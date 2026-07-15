import { NextRequest } from "next/server";
import type { FilterQuery } from "mongoose";
import { connectToDatabase } from "@/lib/db";
import {
  ApplicationModel,
  ProfessionalModel,
  ProjectModel,
  BusinessModel,
} from "@/models";
import type { IApplication } from "@/types";
import { UserRole, NotificationType, ProjectStatus } from "@/types";
import { createApplicationSchema } from "@/lib/validations/application";
import { parsePagination, buildMeta } from "@/lib/pagination";
import { requireAuth, requireRole } from "@/lib/api-auth";
import { apiSuccess, apiError, handleApiError } from "@/lib/api-response";
import { notify } from "@/lib/notify";

export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth();
    await connectToDatabase();

    const searchParams = request.nextUrl.searchParams;
    const { page, limit, skip, sortBy, sortOrder } = parsePagination(searchParams);
    const projectIdParam = searchParams.get("project");

    const filter: FilterQuery<IApplication> = {};

    if (user.role === UserRole.PROFESSIONAL) {
      const professional = await ProfessionalModel.findOne({ user: user.id });

      if (!professional) {
        return apiSuccess({ applications: [] }, buildMeta(page, limit, 0));
      }

      filter.professional = professional._id;
    } else if (user.role === UserRole.BUSINESS) {
      const business = await BusinessModel.findOne({ user: user.id });

      const businessProjectIds = business
        ? await ProjectModel.find({ business: business._id }).distinct("_id")
        : [];

      filter.project = { $in: businessProjectIds };
    }

    // Admins can see everything.

    if (projectIdParam) {
      filter.project = projectIdParam;
    }

    const [applications, total] = await Promise.all([
      ApplicationModel.find(filter)
        .populate({
          path: "professional",
          populate: {
            path: "user",
            select: "name avatarUrl",
          },
        })
        .populate({
          path: "project",
          select: "title business status",
        })
        .sort({ [sortBy]: sortOrder })
        .skip(skip)
        .limit(limit),

      ApplicationModel.countDocuments(filter),
    ]);

    return apiSuccess(
      { applications },
      buildMeta(page, limit, total)
    );
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireRole(UserRole.PROFESSIONAL);
    await connectToDatabase();

    const professional = await ProfessionalModel.findOne({
      user: user.id,
    });

    if (!professional) {
      return apiError(
        "Complete your professional profile before applying",
        "PROFESSIONAL_PROFILE_REQUIRED",
        409
      );
    }

    const body = await request.json();
    const input = createApplicationSchema.parse(body);

    const project = await ProjectModel.findById(input.project);

    if (!project) {
      return apiError(
        "Project not found",
        "NOT_FOUND",
        404
      );
    }

    if (project.status !== ProjectStatus.OPEN) {
      return apiError(
        "This project is no longer accepting applications",
        "PROJECT_CLOSED",
        409
      );
    }

    const application = await ApplicationModel.create({
      project: input.project,
      professional: professional._id,
      coverLetter: input.coverLetter,
      proposedRate: input.proposedRate,
    });

    project.applicantCount += 1;
    await project.save();

    // Notify the project owner
    const business = await BusinessModel.findById(project.business);

    if (business) {
      await notify(
        business.user,
        NotificationType.APPLICATION_RECEIVED,
        `New application received for "${project.title}"`,
        `/projects/${project._id}` // ✅ Fixed route
      );
    }

    return apiSuccess(
      { application },
      undefined,
      201
    );
  } catch (error) {
    return handleApiError(error);
  }
}