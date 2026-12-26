import express from "express";
import { protect, adminOnly } from "../middlewares/authMiddleware.js";
import {
    getFlagUsers,
    addFlag,
    getFlags,
    deleteFlag,
} from "../controllers/flagController.js";

const router = express.Router();

router.get("/users", protect, getFlagUsers);
router.get("/", protect, getFlags);
router.post("/", protect, addFlag);
router.delete("/:id", protect, adminOnly, deleteFlag);

export default router;