import { AuthPayload, UserRole } from "./auth";

declare global {
  namespace Express {
    interface Request {
      user?: AuthPayload & {
        email?: string;
        name?: string;
      };
      file?: Multer.File;
    }
  }
}

export type RoleList = UserRole[];
