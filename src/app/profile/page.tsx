"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useMyBusiness, useMyProfessional, useUpdateMyBusiness, useUpdateMyProfessional } from "@/hooks/useMyProfile";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { UserRole, EXPERIENCE_LEVELS } from "@/types";

const inputClass =
  "w-full rounded-lg border border-input bg-card px-3.5 py-2.5 text-sm text-text-primary outline-none focus:border-brand";
const labelClass = "mb-1.5 block text-sm font-medium text-text-primary";

export default function ProfilePage() {
  const { user } = useCurrentUser();

  return (
    <main className="mx-auto max-w-2xl px-6 py-12">
      <h1 className="font-display text-3xl font-semibold text-text-primary">Your profile</h1>
      <p className="mt-2 text-text-secondary">
        Keep this up to date — it's what businesses and professionals see about you.
      </p>

      <div className="mt-8">
        {user?.role === UserRole.BUSINESS && <BusinessProfileForm />}
        {user?.role === UserRole.PROFESSIONAL && <ProfessionalProfileForm />}
      </div>
    </main>
  );
}

function BusinessProfileForm() {
  const { data: business, isLoading } = useMyBusiness();
  const updateBusiness = useUpdateMyBusiness();
  const [form, setForm] = useState({
    companyName: "",
    industry: "",
    description: "",
    location: "",
    website: "",
    companySize: "",
  });

  useEffect(() => {
    if (business) {
      setForm({
        companyName: business.companyName,
        industry: business.industry,
        description: business.description,
        location: business.location,
        website: business.website ?? "",
        companySize: business.companySize ?? "",
      });
    }
  }, [business]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!business) return;
    try {
      await updateBusiness.mutateAsync({
        id: business._id.toString(),
        input: { ...form, website: form.website || undefined },
      });
      toast.success("Business profile updated");
    } catch {
      toast.error("Couldn't save your changes");
    }
  }

  if (isLoading) return <p className="text-text-muted">Loading…</p>;

  return (
    <Card className="p-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className={labelClass}>Company name</label>
          <input
            className={inputClass}
            value={form.companyName}
            onChange={(e) => setForm({ ...form, companyName: e.target.value })}
          />
        </div>
        <div>
          <label className={labelClass}>Industry</label>
          <input
            className={inputClass}
            value={form.industry}
            onChange={(e) => setForm({ ...form, industry: e.target.value })}
          />
        </div>
        <div>
          <label className={labelClass}>Description</label>
          <textarea
            className={`${inputClass} min-h-[120px] resize-y`}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>
        <div>
          <label className={labelClass}>Location</label>
          <input
            className={inputClass}
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
          />
        </div>
        <div>
          <label className={labelClass}>Website</label>
          <input
            className={inputClass}
            value={form.website}
            onChange={(e) => setForm({ ...form, website: e.target.value })}
            placeholder="https://"
          />
        </div>
        <div>
          <label className={labelClass}>Company size</label>
          <input
            className={inputClass}
            value={form.companySize}
            onChange={(e) => setForm({ ...form, companySize: e.target.value })}
            placeholder="e.g. 11-50"
          />
        </div>
        <Button type="submit" variant="primary" disabled={updateBusiness.isPending} className="w-full">
          {updateBusiness.isPending ? "Saving…" : "Save changes"}
        </Button>
      </form>
    </Card>
  );
}

function ProfessionalProfileForm() {
  const { data: professional, isLoading } = useMyProfessional();
  const updateProfessional = useUpdateMyProfessional();
  const [skillInput, setSkillInput] = useState("");
  const [form, setForm] = useState({
    headline: "",
    bio: "",
    skills: [] as string[],
    hourlyRate: 0,
    location: "",
    experienceLevel: "entry" as (typeof EXPERIENCE_LEVELS)[number],
    yearsOfExperience: 0,
    availability: "available" as "available" | "busy" | "unavailable",
  });

  useEffect(() => {
    if (professional) {
      setForm({
        headline: professional.headline,
        bio: professional.bio,
        skills: professional.skills,
        hourlyRate: professional.hourlyRate,
        location: professional.location,
        experienceLevel: professional.experienceLevel,
        yearsOfExperience: professional.yearsOfExperience,
        availability: professional.availability,
      });
    }
  }, [professional]);

  function addSkill() {
    const trimmed = skillInput.trim();
    if (trimmed && !form.skills.includes(trimmed)) {
      setForm({ ...form, skills: [...form.skills, trimmed] });
    }
    setSkillInput("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!professional) return;
    try {
      await updateProfessional.mutateAsync({
        id: professional._id.toString(),
        input: form,
      });
      toast.success("Profile updated — changes are visible immediately");
    } catch {
      toast.error("Couldn't save your changes");
    }
  }

  if (isLoading) return <p className="text-text-muted">Loading…</p>;

  return (
    <Card className="p-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className={labelClass}>Headline</label>
          <input
            className={inputClass}
            value={form.headline}
            onChange={(e) => setForm({ ...form, headline: e.target.value })}
          />
        </div>
        <div>
          <label className={labelClass}>Bio</label>
          <textarea
            className={`${inputClass} min-h-[120px] resize-y`}
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
          />
        </div>
        <div>
          <label className={labelClass}>Skills</label>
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
          {form.skills.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {form.skills.map((skill) => (
                <button
                  type="button"
                  key={skill}
                  onClick={() => setForm({ ...form, skills: form.skills.filter((s) => s !== skill) })}
                  className="rounded-full bg-hover-bg px-2.5 py-1 text-xs font-medium text-text-secondary hover:bg-danger-bg/15 hover:text-danger"
                >
                  {skill} &times;
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Hourly rate (€)</label>
            <input
              type="number"
              className={inputClass}
              value={form.hourlyRate}
              onChange={(e) => setForm({ ...form, hourlyRate: Number(e.target.value) })}
            />
          </div>
          <div>
            <label className={labelClass}>Years of experience</label>
            <input
              type="number"
              className={inputClass}
              value={form.yearsOfExperience}
              onChange={(e) => setForm({ ...form, yearsOfExperience: Number(e.target.value) })}
            />
          </div>
        </div>
        <div>
          <label className={labelClass}>Location</label>
          <input
            className={inputClass}
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Experience level</label>
            <select
              className={inputClass}
              value={form.experienceLevel}
              onChange={(e) =>
                setForm({ ...form, experienceLevel: e.target.value as typeof form.experienceLevel })
              }
            >
              {EXPERIENCE_LEVELS.map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>Availability</label>
            <select
              className={inputClass}
              value={form.availability}
              onChange={(e) =>
                setForm({ ...form, availability: e.target.value as typeof form.availability })
              }
            >
              <option value="available">Available</option>
              <option value="busy">Busy</option>
              <option value="unavailable">Unavailable</option>
            </select>
          </div>
        </div>
        <Button
          type="submit"
          variant="primary"
          disabled={updateProfessional.isPending}
          className="w-full"
        >
          {updateProfessional.isPending ? "Saving…" : "Save changes"}
        </Button>
      </form>
    </Card>
  );
}
