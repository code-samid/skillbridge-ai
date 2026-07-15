import type { Types } from "mongoose";

/** ── Enums ─────────────────────────────────────────────── */

export enum UserRole {
  ADMIN = "admin",
  BUSINESS = "business",
  PROFESSIONAL = "professional",
}

export enum ProjectStatus {
  OPEN = "open",
  IN_PROGRESS = "in_progress",
  COMPLETED = "completed",
  CANCELLED = "cancelled",
}

export enum ApplicationStatus {
  PENDING = "pending",
  ACCEPTED = "accepted",
  REJECTED = "rejected",
  WITHDRAWN = "withdrawn",
}

export enum ModerationStatus {
  PENDING = "pending",
  APPROVED = "approved",
  REJECTED = "rejected",
}

export enum NotificationType {
  APPLICATION_RECEIVED = "application_received",
  APPLICATION_STATUS_CHANGED = "application_status_changed",
  NEW_MESSAGE = "new_message",
  NEW_REVIEW = "new_review",
  PROJECT_APPROVED = "project_approved",
  PROFILE_APPROVED = "profile_approved",
  SYSTEM = "system",
}

export const EXPERIENCE_LEVELS = ["entry", "intermediate", "expert"] as const;
export type ExperienceLevel = (typeof EXPERIENCE_LEVELS)[number];

/** ── Core domain interfaces (DB shape, minus Mongoose internals) ── */

export interface IUser {
  _id: Types.ObjectId;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  avatarUrl?: string;
  isVerified: boolean;
  isRestricted: boolean;
  refreshTokenVersion: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface IBusiness {
  _id: Types.ObjectId;
  user: Types.ObjectId;
  companyName: string;
  industry: string;
  website?: string;
  logoUrl?: string;
  description: string;
  location: string;
  companySize?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IProfessional {
  _id: Types.ObjectId;
  user: Types.ObjectId;
  headline: string;
  bio: string;
  skills: string[];
  categories: Types.ObjectId[];
  hourlyRate: number;
  currency: string;
  location: string;
  experienceLevel: ExperienceLevel;
  yearsOfExperience: number;
  portfolioUrls: string[];
  availability: "available" | "busy" | "unavailable";
  ratingAverage: number;
  ratingCount: number;
  moderationStatus: ModerationStatus;
  verifiedBadges: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface IProject {
  _id: Types.ObjectId;
  business: Types.ObjectId;
  title: string;
  description: string;
  category: Types.ObjectId;
  budgetMin: number;
  budgetMax: number;
  currency: string;
  location: string;
  isRemote: boolean;
  requiredSkills: string[];
  status: ProjectStatus;
  moderationStatus: ModerationStatus;
  applicantCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface IReview {
  _id: Types.ObjectId;
  project: Types.ObjectId;
  reviewer: Types.ObjectId;
  reviewee: Types.ObjectId;
  rating: number;
  comment: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IFavorite {
  _id: Types.ObjectId;
  user: Types.ObjectId;
  professional?: Types.ObjectId;
  project?: Types.ObjectId;
  createdAt: Date;
}

export interface IApplication {
  _id: Types.ObjectId;
  project: Types.ObjectId;
  professional: Types.ObjectId;
  coverLetter: string;
  proposedRate: number;
  status: ApplicationStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface INotification {
  _id: Types.ObjectId;
  recipient: Types.ObjectId;
  type: NotificationType;
  message: string;
  link?: string;
  isRead: boolean;
  createdAt: Date;
}

export interface IMessage {
  _id: Types.ObjectId;
  conversationId: string;
  sender: Types.ObjectId;
  recipient: Types.ObjectId;
  content: string;
  isRead: boolean;
  createdAt: Date;
}

export interface ICategory {
  _id: Types.ObjectId;
  name: string;
  slug: string;
  description?: string;
  iconName?: string;
  createdAt: Date;
}

/** ── Auth / JWT payload ─────────────────────────────────── */

export interface AccessTokenPayload {
  sub: string; // user id
  role: UserRole;
  tokenVersion: number;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl?: string;
}

/** ── Generic API response envelope ─────────────────────── */

export interface ApiSuccess<T> {
  success: true;
  data: T;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  };
}

export interface ApiError {
  success: false;
  error: {
    message: string;
    code: string;
    details?: unknown;
  };
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;
