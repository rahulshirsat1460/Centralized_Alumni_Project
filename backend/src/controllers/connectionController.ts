import { Request, Response } from "express";
import { Connection } from "../models/Connection";
import { User } from "../models/User";
import { asyncHandler } from "../utils/asyncHandler";

// Loads sent, received, and accepted connections for the signed-in user.
export const getConnections = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user?.userId;

  const connections = await Connection.find({
    $or: [{ sender: userId }, { receiver: userId }]
  })
    .populate("sender", "name email company currentRole profileImage")
    .populate("receiver", "name email company currentRole profileImage")
    .sort({ createdAt: -1 });

  res.json({ connections });
});

export const sendConnectionRequest = asyncHandler(
  async (req: Request, res: Response) => {
    const sender = req.user?.userId;
    const { receiver } = req.body;

    if (!receiver) {
      res.status(400).json({ message: "Receiver is required." });
      return;
    }

    if (sender === receiver) {
      res.status(400).json({ message: "You cannot connect with yourself." });
      return;
    }

    const [senderUser, receiverUser] = await Promise.all([
      User.findById(sender).select("role"),
      User.findById(receiver).select("role name")
    ]);

    if (!senderUser || !receiverUser) {
      res.status(404).json({ message: "User not found." });
      return;
    }

    if (senderUser.role !== "student" || receiverUser.role !== "alumni") {
      res.status(400).json({ message: "Only students can send connection requests to alumni." });
      return;
    }

    const existingConnection = await Connection.findOne({
      $or: [
        { sender, receiver },
        { sender: receiver, receiver: sender }
      ]
    });

    if (existingConnection) {
      res.status(409).json({ message: "A connection request already exists." });
      return;
    }

    const connection = await Connection.create({
      sender,
      receiver,
      status: "pending"
    });

    const populatedConnection = await connection.populate([
      { path: "sender", select: "name email company currentRole profileImage" },
      { path: "receiver", select: "name email company currentRole profileImage" }
    ]);

    res.status(201).json({
      message: "Connection request sent.",
      connection: populatedConnection
    });
  }
);

export const updateConnectionStatus = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.params;
    const { status } = req.body;

    if (!["accepted", "rejected"].includes(status)) {
      res.status(400).json({ message: "Invalid connection status." });
      return;
    }

    const connection = await Connection.findById(id);

    if (!connection) {
      res.status(404).json({ message: "Connection not found." });
      return;
    }

    if (connection.receiver.toString() !== req.user?.userId) {
      res.status(403).json({ message: "Only the receiver can update this request." });
      return;
    }

    connection.status = status;
    await connection.save();

    const populatedConnection = await connection.populate([
      { path: "sender", select: "name email company currentRole profileImage" },
      { path: "receiver", select: "name email company currentRole profileImage" }
    ]);

    res.json({
      message: `Connection request ${status}.`,
      connection: populatedConnection
    });
  }
);
