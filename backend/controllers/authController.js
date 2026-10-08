import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { sendPasswordResetOtpEmail } from "../utils/mailer.js";

//generate JWT Token
const generateToken = (userId) => {
    return jwt. sign ({id: userId}, process.env.JWT_SECRET, {expiresIn: "7d"});
};

// @desc Register a new user
// @route POST /api/users
// @access Public
const registerUser = async (req, res) => {
    try {
        const { name, email, password, profileImageUrl, adminInviteToken } = req.body;

        //check if user already exists
        const userExists = await User.findOne({email});
        if (userExists) {
            return res.status(400).json({message: "User already exists"});
        }

        //Determine User Role: Admin if correct token is provided, otherwise Member
        let role = "member";
        if (adminInviteToken && adminInviteToken == process.env.ADMIN_INVITE_TOKEN) {
            role = "admin";
        }

        //Hash Password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        //Create User
        const user = await User.create({
            name, 
            email, 
            password: hashedPassword, 
            role, 
            profileImageUrl});

        
        //Return User Data with JWT
        res.status(201).json({
            _id: user._id, 
            name: user.name, 
            email: user.email, 
            role: user.role, 
            profileImageUrl: user.profileImageUrl, 
            token: generateToken(user._id), //Generate JWT Token
        });
    } catch (error) {
        res.status(500).json({message: "Server Error Registering User", error: error.message});
    }
}

// @desc Log in a user  
// @route POST /api/auth/login
// @access Public
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        //Check if user exists
        const user = await User.findOne({email});
        if (!user) {
            return res.status(400).json({message: "Invalid Credentials"});
        }

        //Check if password is correct
        const isPasswordCorrect = await bcrypt.compare(password, user.password);
        if (!isPasswordCorrect) {
            return res.status(400).json({message: "Invalid Credentials"});
        }

        //Return User Data with JWT
        res.status(200).json({
            _id: user._id, 
            name: user.name, 
            email: user.email, 
            role: user.role, 
            profileImageUrl: user.profileImageUrl, 
            token: generateToken(user._id), //Generate JWT Token
        });
    } catch (error) {
        res.status(500).json({message: "Server Error Logging In", error: error.message});
    }
}

// @desc Get user profile
// @route GET /api/auth/profile
// @access Private (requires JWT)
const getUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select("-password");
        if (!user) {
            return res.status(404).json({message: "User Not Found"});
        }

        res.status(200).json(user);
    } catch (error) {
        res.status(500).json({message: "Server Error Getting User Profile", error: error.message});
    }
}

// @desc Update user profile
// @route PUT /api/auth/profile
// @access Private (requires JWT)
const updateUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        if (!user) {
            return res.status(404).json({message: "User Not Found"});
        }

        // If email is being changed, check if already in use by another user
        if (req.body.email && req.body.email.toLowerCase().trim() !== user.email.toLowerCase()) {
            const emailTaken = await User.findOne({
                email: req.body.email.toLowerCase().trim(),
                _id: { $ne: req.user._id }
            });
            if (emailTaken) {
                return res.status(400).json({ message: "Email is already in use by another account" });
            }
            user.email = req.body.email.toLowerCase().trim();
        }

        // Update User Data
        if (req.body.name) user.name = req.body.name.trim();
        if (req.body.profileImageUrl !== undefined) user.profileImageUrl = req.body.profileImageUrl;

        if (req.body.password) {
            if (req.body.password.length < 6) {
                return res.status(400).json({ message: "Password must be at least 6 characters" });
            }
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(req.body.password, salt);
            user.password = hashedPassword;
        }

        // Save User
        const updatedUser = await user.save();

        res.status(200).json({
            _id: updatedUser._id, 
            name: updatedUser.name, 
            email: updatedUser.email, 
            role: updatedUser.role, 
            profileImageUrl: updatedUser.profileImageUrl, 
            token: generateToken(updatedUser._id), //Generate JWT Token
        });
    } catch (error) {
        res.status(500).json({message: "Server Error", error: error.message});
    }
};

// @desc Request Password Reset OTP
// @route POST /api/auth/forgot-password
// @access Public
const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ message: "Please provide an email address" });
        }

        const normalizedEmail = email.toLowerCase().trim();
        const user = await User.findOne({ email: normalizedEmail });

        if (!user) {
            return res.status(404).json({ message: "No account found with this email address" });
        }

        // Generate 6-digit numeric OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes from now

        user.resetOtp = otp;
        user.resetOtpExpire = otpExpiry;
        await user.save();

        // Send email via SMTP
        try {
            await sendPasswordResetOtpEmail(user.email, user.name, otp);
        } catch (mailError) {
            console.error("Failed to send OTP email:", mailError.message);
            // We don't rollback since OTP is generated; in dev mode mailer might log to console
        }

        res.status(200).json({
            success: true,
            message: "Password reset OTP sent to your email",
            email: user.email,
        });
    } catch (error) {
        res.status(500).json({ message: "Server error generating OTP", error: error.message });
    }
};

// @desc Verify Reset OTP
// @route POST /api/auth/verify-otp
// @access Public
const verifyResetOtp = async (req, res) => {
    try {
        const { email, otp } = req.body;

        if (!email || !otp) {
            return res.status(400).json({ message: "Email and OTP are required" });
        }

        const normalizedEmail = email.toLowerCase().trim();
        const user = await User.findOne({ email: normalizedEmail });

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        if (!user.resetOtp || user.resetOtp !== otp.trim()) {
            return res.status(400).json({ message: "Invalid verification code" });
        }

        if (!user.resetOtpExpire || user.resetOtpExpire < Date.now()) {
            return res.status(400).json({ message: "OTP has expired. Please request a new one." });
        }

        res.status(200).json({
            success: true,
            message: "OTP verified successfully",
        });
    } catch (error) {
        res.status(500).json({ message: "Server error verifying OTP", error: error.message });
    }
};

// @desc Reset Password using OTP
// @route POST /api/auth/reset-password
// @access Public
const resetPassword = async (req, res) => {
    try {
        const { email, otp, newPassword } = req.body;

        if (!email || !otp || !newPassword) {
            return res.status(400).json({ message: "Email, OTP, and new password are required" });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({ message: "Password must be at least 6 characters" });
        }

        const normalizedEmail = email.toLowerCase().trim();
        const user = await User.findOne({ email: normalizedEmail });

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        if (!user.resetOtp || user.resetOtp !== otp.trim()) {
            return res.status(400).json({ message: "Invalid verification code" });
        }

        if (!user.resetOtpExpire || user.resetOtpExpire < Date.now()) {
            return res.status(400).json({ message: "OTP has expired. Please request a new one." });
        }

        // Hash new password
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(newPassword, salt);

        // Clear OTP fields
        user.resetOtp = null;
        user.resetOtpExpire = null;
        await user.save();

        res.status(200).json({
            success: true,
            message: "Password reset successful! You can now log in with your new password.",
        });
    } catch (error) {
        res.status(500).json({ message: "Server error resetting password", error: error.message });
    }
};

export { 
    registerUser, 
    loginUser, 
    getUserProfile, 
    updateUserProfile, 
    forgotPassword, 
    verifyResetOtp, 
    resetPassword 
};