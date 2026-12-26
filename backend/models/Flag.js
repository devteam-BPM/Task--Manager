import mongoose from "mongoose";

const flagSchema = new mongoose.Schema(
  {
    // The person who received the flag.
    flaggedUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    // The person who assigned the flag.
    flaggedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    // Green or red.
    type: {
      type: String,
      enum: ["green", "red"],
      required: true,
    },
    // Reason is mandatory (visible only to the admin).
    reason: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Flag", flagSchema);