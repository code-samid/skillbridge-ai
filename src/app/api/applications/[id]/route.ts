import { NextRequest } from "next/server";
import { connectToDatabase } from "@/lib/db";
import {
  ApplicationModel,
  ProjectModel,
  BusinessModel,
  ProfessionalModel,
} from "@/models";
import { updateApplicationStatusSchema } from "@/lib/validations/application";
import { requireAuth } from "@/lib/api-auth";
import { apiSuccess, apiError, handleApiError } from "@/lib/api-response";
import { ApplicationStatus, NotificationType, UserRole } from "@/types";
import { notify } from "@/lib/notify";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const user = await requireAuth();
    await connectToDatabase();

    const application = await ApplicationModel.findById(id).populate("project");
    if (!application) {
      return apiError("Application not found", "NOT_FOUND", 404);
    }

    const body = await request.json();
    const { status } = updateApplicationStatusSchema.parse(body);

    const project = await ProjectModel.findById(application.project);
    if (!project) {
      return apiError("Associated project not found", "NOT_FOUND", 404);
    }

    if (status === ApplicationStatus.WITHDRAWN) {
      // Only the applying professional can withdraw their own application.
      const professional = await ProfessionalModel.findOne({ user: user.id });
      const isApplicant =
        professional && professional._id.toString() === application.professional.toString();
      if (!isApplicant) {
        return apiError("Only the applicant can withdraw this application", "FORBIDDEN", 403);
      }
    } else {
      // Accept/reject can only be done by the business that owns the project (or admin).
      const isAdmin = user.role === UserRole.ADMIN;
      let isOwner = false;
      if (!isAdmin) {
        const business = await BusinessModel.findOne({ user: user.id });
        isOwner = !!business && business._id.toString() === project.business.toString();
      }
      if (!isOwner && !isAdmin) {
        return apiError(
          "Only the project owner can accept or reject applications",
          "FORBIDDEN",
          403
        );
      }
    }

    application.status = status;
    await application.save();

    if (status === ApplicationStatus.ACCEPTED || status === ApplicationStatus.REJECTED) {
      const professional = await ProfessionalModel.findById(application.professional);
      if (professional) {
        await notify(
          professional.user,
          NotificationType.APPLICATION_STATUS_CHANGED,
          `Your application for "${project.title}" was ${status}`,
          `/dashboard/applications`
        );
      }
    }

    return apiSuccess({ application });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(_request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const user = await requireAuth();
    await connectToDatabase();

    const application = await ApplicationModel.findById(id);
    if (!application) {
      return apiError("Application not found", "NOT_FOUND", 404);
    }

    const professional = await ProfessionalModel.findOne({ user: user.id });
    const isApplicant =
      professional && professional._id.toString() === application.professional.toString();

    if (!isApplicant && user.role !== UserRole.ADMIN) {
      return apiError("You can only delete your own application", "FORBIDDEN", 403);
    }

    await application.deleteOne();
    return apiSuccess({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
