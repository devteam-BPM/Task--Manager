import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema(
    {
        name: { type: String, required: true },
        email: { type: String, required: true, unique: true },
        password: { type: String, required: true },
        profileImageUrl: { type: String, default: null },
        role: { type: String, enum: ["admin", "member"], default: "member" }, // Role-based access
        resetOtp: { type: String, default: null },
        resetOtpExpire: { type: Date, default: null },
    },
    { timestamps: true }
);

export default mongoose.model("User", UserSchema);