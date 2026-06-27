export type UserRole = "student" | "alumni" | "admin";

export interface AuthPayload {
  userId: string;
  role: UserRole;
}
