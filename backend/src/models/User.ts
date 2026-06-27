import mongoose, { InferSchemaType } from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    password: {
      type: String,
      required: true
    },
    role: {
      type: String,
      enum: ["student", "alumni", "admin"],
      default: "alumni"
    },
    graduationYear: {
      type: Number
    },
    company: {
      type: String,
      default: ""
    },
    currentRole: {
      type: String,
      default: ""
    },
    experience: {
      type: String,
      default: ""
    },
    skills: {
      type: [String],
      default: []
    },
    location: {
      type: String,
      default: ""
    },
    bio: {
      type: String,
      default: ""
    },
    education: {
      type: String,
      default: "Bachelor's Degree"
    },
    documents: {
      type: [String],
      default: []
    },
    profileImage: {
      type: String,
      default: ""
    },
    isApproved: {
      type: Boolean,
      default: false
    },
    reviewStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending"
    }
  },
  { timestamps: true }
);

export type UserDocument = InferSchemaType<typeof userSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const User = mongoose.model("User", userSchema);
