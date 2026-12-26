import mongoose from "mongoose";
import Flag from "../models/Flag.js";
import User from "../models/User.js";

// @desc  GET list of users (only name + id) for the "who to flag" dropdown
// @route GET /api/flags/users
// @access Private (any logged-in user)
const getFlagUsers = async (req, res) => {
    try {
        const users = await User.find().select("name");
        res.status(200).json(users);
    } catch (error) {
        res.status(500).json({ message: "Server Error", error: error.message });
    }
};

// @desc  POST add a green/red flag
// @route POST /api/flags
// @access Private (any logged-in user)
const addFlag = async (req, res) => {
    try {
        const { flaggedUser, type, reason } = req.body;

        if (!flaggedUser || !type || !reason || !reason.trim()) {
            return res.status(400).json({
                message: "flaggedUser, type and reason are required",
            });
        }

        if (!["green", "red"].includes(type)) {
            return res.status(400).json({ message: "type must be green or red" });
        }

        if (!mongoose.Types.ObjectId.isValid(flaggedUser)) {
            return res.status(400).json({ message: "Invalid user" });
        }

        if (flaggedUser === req.user._id.toString()) {
            return res.status(400).json({ message: "You cannot flag yourself" });
        }

        const userExists = await User.findById(flaggedUser);
        if (!userExists) {
            return res.status(404).json({ message: "User not found" });
        }

        const flag = await Flag.create({
            flaggedUser,
            flaggedBy: req.user._id,
            type,
            reason: reason.trim(),
        });

        res.status(201).json({ message: "Flag added successfully", flagId: flag._id });
    } catch (error) {
        res.status(500).json({ message: "Server Error", error: error.message });
    }
};

// @desc  GET all flags. Admin sees reason + who gave it. Members do not.
// @route GET /api/flags
// @access Private
const getFlags = async (req, res) => {
    try {
        const isAdmin = req.user.role === "admin";

        let flags;
        if (isAdmin) {
            flags = await Flag.find()
                .sort({ createdAt: -1 })
                .populate("flaggedUser", "name")
                .populate("flaggedBy", "name");
        } else {
            flags = await Flag.find()
                .sort({ createdAt: -1 })
                .select("-reason -flaggedBy")
                .populate("flaggedUser", "name");
        }

        res.status(200).json(flags);
    } catch (error) {
        res.status(500).json({ message: "Server Error", error: error.message });
    }
};

// @desc  DELETE a flag
// @route DELETE /api/flags/:id
// @access Private (Admin only)
const deleteFlag = async (req, res) => {
    try {
        const flag = await Flag.findByIdAndDelete(req.params.id);
        if (!flag) return res.status(404).json({ message: "Flag not found" });
        res.status(200).json({ message: "Flag deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Server Error", error: error.message });
    }
};

export { getFlagUsers, addFlag, getFlags, deleteFlag };