import { Request, Response } from "express";
import mongoose from "mongoose";
import { Application } from "../models/Application";
import { Job } from "../models/Job";
import { asyncHandler } from "../utils/asyncHandler";

// Returns job listings enriched with application counts and the current user's apply state.
export const getJobs = asyncHandler(async (req: Request, res: Response) => {
  const jobs = await Job.find()
    .populate("postedBy", "name company currentRole profileImage")
    .sort({ createdAt: -1 });

  const jobIds = jobs.map((job) => job._id);
  const applications = await Application.find({ job: { $in: jobIds } }).select(
    "job applicant status"
  );

  const applicationCount = new Map<string, number>();
  const appliedJobIds = new Set<string>();
  const applicationStatus = new Map<string, string>();

  applications.forEach((application) => {
    const key = application.job.toString();
    applicationCount.set(key, (applicationCount.get(key) ?? 0) + 1);

    if (application.applicant.toString() === req.user?.userId) {
      appliedJobIds.add(key);
      applicationStatus.set(key, application.status);
    }
  });

  const enrichedJobs = jobs.map((job) => ({
    ...job.toObject(),
    applicationCount: applicationCount.get(job._id.toString()) ?? 0,
    hasApplied: appliedJobIds.has(job._id.toString()),
    applicationStatus: applicationStatus.get(job._id.toString()) ?? null
  }));

  res.json({ jobs: enrichedJobs });
});

// Allows alumni to publish richer job details for students to browse and apply.
export const createJob = asyncHandler(async (req: Request, res: Response) => {
  const { title, company, location, salary, description } = req.body;
  const requiredSkills =
    typeof req.body.requiredSkills === "string"
      ? req.body.requiredSkills
          .split(",")
          .map((skill: string) => skill.trim())
          .filter(Boolean)
      : Array.isArray(req.body.requiredSkills)
        ? req.body.requiredSkills
        : [];

  if (!title || !company || !location || !description) {
    res.status(400).json({ message: "Title, company, location, and description are required." });
    return;
  }

  const job = await Job.create({
    title,
    company,
    location,
    salary: salary || "",
    description,
    requiredSkills,
    postedBy: req.user?.userId
  });

  const populatedJob = await job.populate("postedBy", "name company currentRole profileImage");

  res.status(201).json({
    message: "Job posted successfully.",
    job: populatedJob
  });
});

// Stores a student's application while preventing duplicate submissions per job.
export const applyForJob = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const coverLetter = String(req.body.coverLetter ?? "").trim();
  const resume = req.file ? `/uploads/resumes/${req.file.filename}` : "";

  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400).json({ message: "Invalid job id." });
    return;
  }

  const job = await Job.findById(id);
  if (!job) {
    res.status(404).json({ message: "Job not found." });
    return;
  }

  const existingApplication = await Application.findOne({
    job: id,
    applicant: req.user?.userId
  });

  if (existingApplication) {
    res.status(409).json({ message: "You have already applied for this job." });
    return;
  }

  if (!resume) {
    res.status(400).json({ message: "Please upload your resume before applying." });
    return;
  }

  const application = await Application.create({
    job: id,
    applicant: req.user?.userId,
    coverLetter,
    resume
  });

  const populatedApplication = await application.populate([
    { path: "job", populate: { path: "postedBy", select: "name company currentRole" } },
    { path: "applicant", select: "name email currentRole skills graduationYear" }
  ]);

  res.status(201).json({
    message: "Application submitted successfully.",
    application: populatedApplication
  });
});

export const getJobApplications = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400).json({ message: "Invalid job id." });
    return;
  }

  const job = await Job.findById(id);
  if (!job) {
    res.status(404).json({ message: "Job not found." });
    return;
  }

  if (job.postedBy.toString() !== req.user?.userId) {
    res.status(403).json({ message: "You can only review applications for your own jobs." });
    return;
  }

  const applications = await Application.find({ job: id })
    .populate("applicant", "name email currentRole skills graduationYear documents")
    .sort({ createdAt: -1 });

  res.json({ applications });
});

export const updateApplicationStatus = asyncHandler(async (req: Request, res: Response) => {
  const { applicationId } = req.params;
  const nextStatus = String(req.body.status ?? "").trim();

  if (!mongoose.Types.ObjectId.isValid(applicationId)) {
    res.status(400).json({ message: "Invalid application id." });
    return;
  }

  if (!["accepted", "rejected"].includes(nextStatus)) {
    res.status(400).json({ message: "Status must be accepted or rejected." });
    return;
  }

  const application = await Application.findById(applicationId).populate("job");
  if (!application) {
    res.status(404).json({ message: "Application not found." });
    return;
  }

  const job = application.job as unknown as { postedBy: { toString(): string } };
  if (job.postedBy.toString() !== req.user?.userId) {
    res.status(403).json({ message: "You can only update applications for your own jobs." });
    return;
  }

  application.status = nextStatus as "accepted" | "rejected";
  await application.save();

  const populatedApplication = await application.populate([
    { path: "job", populate: { path: "postedBy", select: "name company currentRole" } },
    { path: "applicant", select: "name email currentRole skills graduationYear documents" }
  ]);

  res.json({
    message: `Application ${nextStatus}.`,
    application: populatedApplication
  });
});
