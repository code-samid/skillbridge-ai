"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useCategories } from "@/hooks/useCategories";
import { apiClient } from "@/lib/api-client";
import { createProjectSchema, type CreateProjectInput } from "@/lib/validations/project";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

const inputClass =
  "w-full rounded-lg border border-input bg-card px-3.5 py-2.5 text-sm text-text-primary outline-none focus:border-brand";
const labelClass = "mb-1.5 block text-sm font-medium text-text-primary";
const errorClass = "mt-1 text-xs text-danger";

export default function AddServicePage() {
  const router = useRouter();
  const { data: categories } = useCategories();
  const [skillInput, setSkillInput] = useState("");

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CreateProjectInput>({
    resolver: zodResolver(createProjectSchema),
    defaultValues: {
      currency: "EUR",
      isRemote: false,
      requiredSkills: [],
    },
  });

  const requiredSkills = watch("requiredSkills") ?? [];

  function addSkill() {
    const trimmed = skillInput.trim();
    if (trimmed && !requiredSkills.includes(trimmed)) {
      setValue("requiredSkills", [...requiredSkills, trimmed]);
    }
    setSkillInput("");
  }

  function removeSkill(skill: string) {
    setValue(
      "requiredSkills",
      requiredSkills.filter((s) => s !== skill)
    );
  }

  async function onSubmit(input: CreateProjectInput) {
    try {
      await apiClient.post("/projects", input);
      toast.success("Project submitted for review");
      router.push("/services/manage");
    } catch (error) {
      const message =
        (error as { response?: { data?: { error?: { message?: string } } } }).response
          ?.data?.error?.message ?? "Something went wrong. Please try again.";
      toast.error(message);
    }
  }

  return (
    <main className="mx-auto max-w-2xl px-6 py-12">
      <h1 className="font-display text-3xl font-semibold text-text-primary">Post a project</h1>
      <p className="mt-2 text-text-secondary">
        New projects are reviewed before appearing in Explore — usually within a few hours.
      </p>

      <Card className="mt-8 p-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <label className={labelClass}>Project title</label>
            <input className={inputClass} {...register("title")} placeholder="e.g. Rebuild our e-commerce storefront" />
            {errors.title && <p className={errorClass}>{errors.title.message}</p>}
          </div>

          <div>
            <label className={labelClass}>Description</label>
            <textarea
              className={`${inputClass} min-h-[140px] resize-y`}
              {...register("description")}
              placeholder="Describe the scope, deliverables, and timeline."
            />
            {errors.description && <p className={errorClass}>{errors.description.message}</p>}
          </div>

          <div>
            <label className={labelClass}>Category</label>
            <select className={inputClass} {...register("category")}>
              <option value="">Select a category</option>
              {categories?.map((cat) => (
                <option key={cat._id.toString()} value={cat._id.toString()}>
                  {cat.name}
                </option>
              ))}
            </select>
            {errors.category && <p className={errorClass}>{errors.category.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Budget min (€)</label>
              <input
                type="number"
                className={inputClass}
                {...register("budgetMin", { valueAsNumber: true })}
              />
              {errors.budgetMin && <p className={errorClass}>{errors.budgetMin.message}</p>}
            </div>
            <div>
              <label className={labelClass}>Budget max (€)</label>
              <input
                type="number"
                className={inputClass}
                {...register("budgetMax", { valueAsNumber: true })}
              />
              {errors.budgetMax && <p className={errorClass}>{errors.budgetMax.message}</p>}
            </div>
          </div>

          <div>
            <label className={labelClass}>Location</label>
            <input className={inputClass} {...register("location")} placeholder="e.g. Kuopio, Finland" />
            {errors.location && <p className={errorClass}>{errors.location.message}</p>}
          </div>

          <label className="flex items-center gap-2 text-sm text-text-primary">
            <input
              type="checkbox"
              {...register("isRemote")}
              className="h-4 w-4 rounded border-input accent-brand"
            />
            This project can be done remotely
          </label>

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

          <Button type="submit" variant="cta" disabled={isSubmitting} className="w-full">
            {isSubmitting ? "Submitting…" : "Submit project for review"}
          </Button>
        </form>
      </Card>
    </main>
  );
}
