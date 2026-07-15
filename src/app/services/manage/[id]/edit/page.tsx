"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useCategories } from "@/hooks/useCategories";
import { useProject, useUpdateProject } from "@/hooks/useProjects";
import { updateProjectSchema, type UpdateProjectInput } from "@/lib/validations/project";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ProjectStatus } from "@/types";

const inputClass =
  "w-full rounded-lg border border-input bg-card px-3.5 py-2.5 text-sm text-text-primary outline-none focus:border-brand";
const labelClass = "mb-1.5 block text-sm font-medium text-text-primary";
const errorClass = "mt-1 text-xs text-danger";

export default function EditServicePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { data: project, isLoading } = useProject(params.id);
  const { data: categories } = useCategories();
  const updateProject = useUpdateProject();
  const [skillInput, setSkillInput] = useState("");

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<UpdateProjectInput>({
    resolver: zodResolver(updateProjectSchema),
  });

  useEffect(() => {
    if (project) {
      reset({
        title: project.title,
        description: project.description,
        category: project.category._id.toString(),
        budgetMin: project.budgetMin,
        budgetMax: project.budgetMax,
        location: project.location,
        isRemote: project.isRemote,
        requiredSkills: project.requiredSkills,
        status: project.status,
      });
    }
  }, [project, reset]);

  const requiredSkills = watch("requiredSkills") ?? [];

  function addSkill() {
    const trimmed = skillInput.trim();
    if (trimmed && !requiredSkills.includes(trimmed)) {
      setValue("requiredSkills", [...requiredSkills, trimmed]);
    }
    setSkillInput("");
  }

  function removeSkill(skill: string) {
    setValue("requiredSkills", requiredSkills.filter((s) => s !== skill));
  }

  async function onSubmit(input: UpdateProjectInput) {
    try {
      await updateProject.mutateAsync({ id: params.id, input });
      toast.success("Project updated");
      router.push("/services/manage");
    } catch {
      toast.error("Couldn't save your changes");
    }
  }

  if (isLoading || !project) {
    return (
      <main className="mx-auto max-w-2xl px-6 py-12">
        <p className="text-text-muted">Loading project…</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-2xl px-6 py-12">
      <h1 className="font-display text-3xl font-semibold text-text-primary">Edit project</h1>

      <Card className="mt-8 p-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <label className={labelClass}>Project title</label>
            <input className={inputClass} {...register("title")} />
            {errors.title && <p className={errorClass}>{errors.title.message}</p>}
          </div>

          <div>
            <label className={labelClass}>Description</label>
            <textarea className={`${inputClass} min-h-[140px] resize-y`} {...register("description")} />
            {errors.description && <p className={errorClass}>{errors.description.message}</p>}
          </div>

          <div>
            <label className={labelClass}>Category</label>
            <select className={inputClass} {...register("category")}>
              {categories?.map((cat) => (
                <option key={cat._id.toString()} value={cat._id.toString()}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Budget min (€)</label>
              <input type="number" className={inputClass} {...register("budgetMin", { valueAsNumber: true })} />
            </div>
            <div>
              <label className={labelClass}>Budget max (€)</label>
              <input type="number" className={inputClass} {...register("budgetMax", { valueAsNumber: true })} />
            </div>
          </div>

          <div>
            <label className={labelClass}>Location</label>
            <input className={inputClass} {...register("location")} />
          </div>

          <label className="flex items-center gap-2 text-sm text-text-primary">
            <input type="checkbox" {...register("isRemote")} className="h-4 w-4 rounded border-input accent-brand" />
            This project can be done remotely
          </label>

          <div>
            <label className={labelClass}>Status</label>
            <select className={inputClass} {...register("status")}>
              {Object.values(ProjectStatus).map((s) => (
                <option key={s} value={s} className="capitalize">
                  {s.replace("_", " ")}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Required skills</label>
            <div className="flex gap-2">
              <input
                className={inputClass}
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addSkill();
                  }
                }}
                placeholder="Type a skill and press Enter"
              />
              <Button type="button" variant="outline" onClick={addSkill}>
                Add
              </Button>
            </div>
            {requiredSkills.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {requiredSkills.map((skill) => (
                  <button
                    type="button"
                    key={skill}
                    onClick={() => removeSkill(skill)}
                    className="rounded-full bg-hover-bg px-2.5 py-1 text-xs font-medium text-text-secondary hover:bg-danger-bg/15 hover:text-danger"
                  >
                    {skill} &times;
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <Button type="submit" variant="primary" disabled={isSubmitting} className="flex-1">
              {isSubmitting ? "Saving…" : "Save changes"}
            </Button>
            <Button type="button" variant="outline" onClick={() => router.push("/services/manage")}>
              Cancel
            </Button>
          </div>
        </form>
      </Card>
    </main>
  );
}
