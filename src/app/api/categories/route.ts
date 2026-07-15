import { NextRequest } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { CategoryModel } from "@/models";
import { createCategorySchema } from "@/lib/validations/category";
import { requireRole } from "@/lib/api-auth";
import { apiSuccess, handleApiError } from "@/lib/api-response";
import { UserRole } from "@/types";

// No request-derived data is used in GET, so Next.js would otherwise try to
// prerender this route at build time — forcing it dynamic keeps category
// data fresh on every request instead of frozen at build.
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await connectToDatabase();
    const categories = await CategoryModel.find().sort({ name: 1 });
    return apiSuccess({ categories });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireRole(UserRole.ADMIN);
    await connectToDatabase();

    const body = await request.json();
    const input = createCategorySchema.parse(body);

    const category = await CategoryModel.create(input);
    return apiSuccess({ category }, undefined, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
