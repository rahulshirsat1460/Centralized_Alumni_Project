import { Request, Response } from "express";
import mongoose from "mongoose";
import { Connection } from "../models/Connection";
import { Message } from "../models/Message";
import { asyncHandler } from "../utils/asyncHandler";

async function ensureAcceptedConnection(currentUserId: string, otherUserId: string) {
  return Connection.findOne({
    status: "accepted",
    $or: [
      { sender: currentUserId, receiver: otherUserId },
      { sender: otherUserId, receiver: currentUserId }
    ]
  });
}

// Returns the full conversation history for two users who are already connected.
export const getMessagesWithUser = asyncHandler(async (req: Request, res: Response) => {
  const currentUserId = req.user?.userId;
  const { userId } = req.params;

  if (!currentUserId || !mongoose.Types.ObjectId.isValid(userId)) {
    res.status(400).json({ message: "Valid user id is required." });
    return;
  }

  const connection = await ensureAcceptedConnection(currentUserId, userId);
  if (!connection) {
    res.status(403).json({ message: "Messaging is available only after an accepted connection." });
    return;
  }

  const messages = await Message.find({
    $or: [
      { sender: currentUserId, receiver: userId },
      { sender: userId, receiver: currentUserId }
    ]
  })
    .populate("sender", "name email profileImage role")
    .populate("receiver", "name email profileImage role")
    .sort({ createdAt: 1 });

  res.json({ messages });
});

// Persists a new one-to-one message after verifying the connection is accepted.
export const sendMessage = asyncHandler(async (req: Request, res: Response) => {
  const currentUserId = req.user?.userId;
  const { userId } = req.params;
  const content = String(req.body.content ?? "").trim();

  if (!currentUserId || !mongoose.Types.ObjectId.isValid(userId)) {
    res.status(400).json({ message: "Valid user id is required." });
    return;
  }

  if (!content) {
    res.status(400).json({ message: "Message content is required." });
    return;
  }

  const connection = await ensureAcceptedConnection(currentUserId, userId);
  if (!connection) {
    res.status(403).json({ message: "Messaging is available only after an accepted connection." });
    return;
  }

  const message = await Message.create({
    sender: currentUserId,
    receiver: userId,
    content
  });

  const populatedMessage = await message.populate([
    { path: "sender", select: "name email profileImage role" },
    { path: "receiver", select: "name email profileImage role" }
  ]);

  res.status(201).json({
    message: "Message sent successfully.",
    chatMessage: populatedMessage
  });
});
