// controllers/authController.js - handles OTP request, verification, and auth status endpoints.
// Generates and hashes OTPs, stores them on the user, and returns a JWT after successful verify.
const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const { validationResult } = require("express-validator");
const User = require("../models/User");
const sendOtpEmail = require("../utils/sendOtpEmail");

const OTP_EXPIRES_MINUTES = 10;

const generateOtp = () => String(crypto.randomInt(100000, 1000000));

const hashOtp = (otp) => crypto.createHash("sha256").update(otp).digest("hex");

const normalizeEmail = (email) => email.trim().toLowerCase();

const createToken = (user) => {
  return jwt.sign(
    { id: user._id.toString(), email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
  );
};

const parseExpiresToMs = (str) => {
  if (!str) return 24 * 60 * 60 * 1000; // default 1 day
  const m = String(str).trim().toLowerCase().match(/^(\d+)(d|h|m|s)?$/);
  if (!m) return 24 * 60 * 60 * 1000;
  const v = Number(m[1]);
  const u = m[2] || 'd';
  switch (u) {
    case 'd':
      return v * 24 * 60 * 60 * 1000;
    case 'h':
      return v * 60 * 60 * 1000;
    case 'm':
      return v * 60 * 1000;
    case 's':
      return v * 1000;
    default:
      return v * 24 * 60 * 60 * 1000;
  }
};

const requestOtp = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const email = normalizeEmail(req.body.email);
    const name = String(req.body.name || "").trim();
    const otp = generateOtp();
    const otpHash = hashOtp(otp);
    const otpExpiresAt = new Date(Date.now() + OTP_EXPIRES_MINUTES * 60 * 1000);

    const updateDoc = {
      email,
      otp: otpHash,
      otpExpiresAt,
    };

    if (name) {
      updateDoc.name = name;
    }

    await User.findOneAndUpdate(
      { email },
      updateDoc,
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
    );

    await sendOtpEmail(email, otp);
    console.log(`OTP for ${email}: ${otp}`);

    return res.status(200).json({
      message: "OTP sent to email successfully",
    });
  } catch (error) {
    console.error("requestOtp failed:", error);
    return res.status(500).json({ message: "Failed to send OTP" });
  }
};

const verifyOtp = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const email = normalizeEmail(req.body.email);
  const { otp } = req.body;
  const user = await User.findOne({ email });

  if (!user || !user.otp || !user.otpExpiresAt) {
    return res.status(400).json({ message: "OTP request not found. Please request a new OTP." });
  }

  if (user.otpExpiresAt.getTime() < Date.now()) {
    return res.status(400).json({ message: "OTP has expired. Please request a new OTP." });
  }

  if (user.otp !== hashOtp(otp)) {
    return res.status(400).json({ message: "Invalid OTP" });
  }

  user.otp = null;
  user.otpExpiresAt = null;
  user.isVerified = true;
  await user.save();

  const token = createToken(user);

  // Set token as HTTP-only cookie
  const cookieMaxAge = parseExpiresToMs(process.env.JWT_EXPIRES_IN || '1d');
  const secureFlag = process.env.NODE_ENV === 'production' && String(process.env.SMTP_SECURE).toLowerCase() === 'true';
  res.cookie('token', token, {
    httpOnly: true,
    secure: secureFlag,
    sameSite: 'lax',
    maxAge: cookieMaxAge,
  });

  return res.status(200).json({
    message: user.isVerified ? "User verified successfully" : "Verification failed",
    token,
    user: {
      id: user._id,
      email: user.email,
      isVerified: user.isVerified,
    },
  });
};

const authStatus = async (req, res) => {
  const email = normalizeEmail(req.query.email);

  if (!email) {
    return res.status(400).json({ message: "Email is required" });
  }

  const user = await User.findOne({ email });

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  return res.status(200).json({
    user: {
      id: user._id,
      email: user.email,
      isVerified: user.isVerified,
    },
  });
};

const getCurrentUser = async (req, res) => {
  try {
    const userId = req.user && req.user.id;
    if (!userId) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({
      user: {
        id: user._id,
        email: user.email,
        isVerified: user.isVerified,
      },
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch current user",
      error: error.message,
    });
  }
};

const logout = async (req, res) => {
  const secureFlag = process.env.NODE_ENV === 'production' && String(process.env.SMTP_SECURE).toLowerCase() === 'true';
  res.clearCookie('token', { httpOnly: true, secure: secureFlag, sameSite: 'lax' });
  return res.status(200).json({ message: 'Logged out' });
};

module.exports = {
  requestOtp,
  verifyOtp,
  authStatus,
  getCurrentUser,
  logout
};
