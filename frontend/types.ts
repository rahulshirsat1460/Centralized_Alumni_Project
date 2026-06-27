export type UserRole = "student" | "alumni" | "admin";

export interface User {
  _id?: string;
  id?: string;
  name: string;
  email: string;
  role: UserRole;
  graduationYear?: number;
  company?: string;
  currentRole?: string;
  experience?: string;
  skills?: string[];
  location?: string;
  documents?: string[];
  profileImage?: string;
  bio?: string;
  education?: string;
  isApproved?: boolean;
  reviewStatus?: "pending" | "approved" | "rejected";
}

export interface Job {
  _id: string;
  title: string;
  company: string;
  location: string;
  salary?: string;
  description: string;
  requiredSkills?: string[];
  postedBy: {
    _id?: string;
    name: string;
    company?: string;
    currentRole?: string;
    profileImage?: string;
  };
  createdAt: string;
  applicationCount?: number;
  hasApplied?: boolean;
  applicationStatus?: "pending" | "accepted" | "rejected" | null;
}

export interface JobApplication {
  _id: string;
  job?: string;
  applicant: {
    _id?: string;
    name: string;
    email: string;
    currentRole?: string;
    graduationYear?: number;
    skills?: string[];
    documents?: string[];
  };
  coverLetter?: string;
  resume?: string;
  status: "pending" | "accepted" | "rejected";
  createdAt: string;
}

export interface ConnectionUser {
  _id: string;
  name: string;
  email: string;
  company?: string;
  currentRole?: string;
  profileImage?: string;
}

export interface Connection {
  _id: string;
  sender: ConnectionUser;
  receiver: ConnectionUser;
  status: "pending" | "accepted" | "rejected";
  createdAt: string;
}

export interface ChatMessage {
  _id: string;
  sender: ConnectionUser;
  receiver: ConnectionUser;
  content: string;
  createdAt: string;
}
