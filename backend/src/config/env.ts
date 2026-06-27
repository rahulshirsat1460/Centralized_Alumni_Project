import dotenv from "dotenv";

dotenv.config();

export const env = {
  port: Number(process.env.PORT ?? 4000),
  mongoUri:
    process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017/alumni-networking-portal",
  jwtSecret: process.env.JWT_SECRET ?? "super-secret-key",
  clientUrl: process.env.CLIENT_URL ?? "http://localhost:5173",
  adminEmail: process.env.ADMIN_EMAIL ?? "admin.portal@gmail.com",
  adminPassword: process.env.ADMIN_PASSWORD ?? "Admin@123"
};
