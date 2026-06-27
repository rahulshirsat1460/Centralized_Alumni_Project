import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { env } from "./env";
import { User } from "../models/User";
import { Job } from "../models/Job";

export async function connectDatabase() {
  await mongoose.connect(env.mongoUri);
  await seedData();
}

async function seedData() {
  const seedUsers = [
    {
      name: "Portal Admin",
      email: env.adminEmail,
      role: "admin",
      graduationYear: 2000,
      isApproved: true,
      reviewStatus: "approved",
      skills: ["Review", "Community Management"],
      location: "Campus Office",
      education: "Institution Administration"
    },
    {
      name: "Student User",
      email: "student.portal@gmail.com",
      role: "student",
      graduationYear: 2026,
      isApproved: true,
      reviewStatus: "approved",
      skills: ["Web Development", "Data Analysis"],
      location: "Mumbai",
      education: "B.Tech Computer Science"
    },
    {
      name: "Aarav Mehta",
      email: "aarav.mehta.portal@gmail.com",
      role: "alumni",
      graduationYear: 2019,
      isApproved: true,
      reviewStatus: "approved",
      company: "Google",
      currentRole: "Software Engineer",
      experience: "6 years",
      skills: ["React", "System Design", "Mentorship"],
      location: "Bengaluru",
      education: "B.Tech Computer Science",
      bio: "Helping students break into product engineering."
    },
    {
      name: "Isha Kapoor",
      email: "isha.kapoor.portal@gmail.com",
      role: "alumni",
      graduationYear: 2017,
      isApproved: true,
      reviewStatus: "approved",
      company: "Microsoft",
      currentRole: "Product Manager",
      experience: "8 years",
      skills: ["Product Strategy", "Leadership", "Career Guidance"],
      location: "Hyderabad",
      education: "MBA, Product Management",
      bio: "Passionate about building mentoring pathways for graduates."
    },
    {
      name: "Neha Sharma",
      email: "neha.sharma.portal@gmail.com",
      role: "alumni",
      graduationYear: 2016,
      isApproved: true,
      reviewStatus: "approved",
      company: "Amazon",
      currentRole: "Senior Data Scientist",
      experience: "9 years",
      skills: ["Python", "Machine Learning", "Analytics"],
      location: "Pune",
      education: "M.Tech Data Science",
      bio: "Guiding students who want to move into data and applied AI roles."
    },
    {
      name: "Rohan Desai",
      email: "rohan.desai.portal@gmail.com",
      role: "alumni",
      graduationYear: 2018,
      isApproved: true,
      reviewStatus: "approved",
      company: "Adobe",
      currentRole: "UX Engineer",
      experience: "7 years",
      skills: ["Design Systems", "Frontend", "Accessibility"],
      location: "Mumbai",
      education: "B.Des Interaction Design",
      bio: "Focused on building product experiences that are usable and inclusive."
    },
    {
      name: "Priya Nair",
      email: "priya.nair.portal@gmail.com",
      role: "alumni",
      graduationYear: 2015,
      isApproved: true,
      reviewStatus: "approved",
      company: "Infosys",
      currentRole: "Engineering Manager",
      experience: "10 years",
      skills: ["Leadership", "Java", "Cloud Architecture"],
      location: "Chennai",
      education: "B.E. Information Technology",
      bio: "Enjoys mentoring early-career engineers on growth, delivery, and communication."
    }
  ];

  for (const seedUser of seedUsers) {
    const password =
      seedUser.role === "admin"
        ? await bcrypt.hash(env.adminPassword, 10)
        : await bcrypt.hash("Password@123", 10);

    if (seedUser.role === "admin") {
      await User.findOneAndUpdate(
        { email: seedUser.email },
        {
          ...seedUser,
          password
        },
        {
          upsert: true,
          new: true,
          setDefaultsOnInsert: true
        }
      );
      continue;
    }

    const existingUser = await User.findOne({ email: seedUser.email });
    if (existingUser) {
      continue;
    }

    await User.create({
      ...seedUser,
      password
    });
  }

  const alumni = await User.findOne({ email: "aarav.mehta.portal@gmail.com" });
  if (!alumni) {
    return;
  }

  const existingJob = await Job.findOne({ title: "Frontend Engineer" });
  if (!existingJob) {
    await Job.create({
      title: "Frontend Engineer",
      company: "Google",
      location: "Bengaluru",
      salary: "INR 18-24 LPA",
      requiredSkills: ["React", "TypeScript", "UI Engineering"],
      description:
        "Looking for a React-focused engineer with strong UI fundamentals, accessibility awareness, and collaboration skills.",
      postedBy: alumni._id
    });
  }
}
