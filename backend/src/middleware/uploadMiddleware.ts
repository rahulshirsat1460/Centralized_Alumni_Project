import fs from "fs";
import path from "path";
import multer from "multer";

const uploadsRoot = path.resolve(process.cwd(), "backend", "uploads");

["documents", "profiles", "resumes"].forEach((folder) => {
  const dir = path.join(uploadsRoot, folder);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

function createStorage(folder: "documents" | "profiles" | "resumes") {
  return multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, path.join(uploadsRoot, folder)),
    filename: (_req, file, cb) => {
      const stamp = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
      const ext = path.extname(file.originalname);
      cb(null, `${folder}-${stamp}${ext}`);
    }
  });
}

export const documentUpload = multer({ storage: createStorage("documents") });
export const profileUpload = multer({ storage: createStorage("profiles") });
export const resumeUpload = multer({ storage: createStorage("resumes") });
