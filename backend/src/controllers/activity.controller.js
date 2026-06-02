import ActivityLog from "../models/ActivityLog.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const listActivity = asyncHandler(async (_req, res) => {
  res.json(await ActivityLog.find().populate("actor", "name email role").sort("-createdAt").limit(100));
});
