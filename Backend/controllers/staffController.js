// controllers/staffController.js - handles full CRUD for staff users in HMS.
// Uses the StaffUser model helpers to hash passwords, sanitize output, and manage updates safely.
const { validationResult } = require("express-validator");
const jwt = require("jsonwebtoken");
const StaffUser = require("../models/staffUser");
const DoctorProfile = require("../models/doctors");

const buildStaffPayload = (body) => ({
  employeeId: body.employeeId,
  name: body.name,
  email: body.email,
  role: body.role,
  phone: body.phone ?? null,
  avatar: body.avatar ?? null,
  isActive: typeof body.isActive === "boolean" ? body.isActive : true,
});

const buildDoctorProfilePayload = (staffUserId, body) => {
  const profile = body.doctorProfile || {};

  return {
    staffUserId,
    specialization: profile.specialization,
    qualifications: Array.isArray(profile.qualifications) ? profile.qualifications : [],
    licenseNumber: profile.licenseNumber,
    experienceYears: Number.isInteger(profile.experienceYears) ? profile.experienceYears : 0,
    bio: typeof profile.bio === "string" ? profile.bio : null,
    isAcceptingPatients:
      typeof profile.isAcceptingPatients === "boolean" ? profile.isAcceptingPatients : true,
  };
};

const handleValidation = (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return false;
  }
  return true;
};

const parseExpiresToMs = (str) => {
  if (!str) return 24 * 60 * 60 * 1000;
  const m = String(str).trim().toLowerCase().match(/^(\d+)(d|h|m|s)?$/);
  if (!m) return 24 * 60 * 60 * 1000;
  const v = Number(m[1]);
  const u = m[2] || "d";
  switch (u) {
    case "d":
      return v * 24 * 60 * 60 * 1000;
    case "h":
      return v * 60 * 60 * 1000;
    case "m":
      return v * 60 * 1000;
    case "s":
      return v * 1000;
    default:
      return 24 * 60 * 60 * 1000;
  }
};

const createToken = (staffUser) => {
  return jwt.sign(
    {
      id: staffUser._id.toString(),
      email: staffUser.email,
      role: staffUser.role,
      kind: "staff",
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
  );
};

const createStaffUser = async (req, res) => {
  try {
    if (!handleValidation(req, res)) return;

    const { password, ...rest } = req.body; // req.body ke andar se password ko alag ker de ga or rest of thing ko alag
    if (!password) {
      return res.status(400).json({ message: "password is required" });
    }

    const existing = await StaffUser.findOne({
      $or: [{ email: rest.email?.trim().toLowerCase() }, { employeeId: rest.employeeId?.trim().toUpperCase() }],
    });

    if (existing) {
      return res.status(409).json({ message: "Staff user already exists" });
    }

    const staffUser = new StaffUser(buildStaffPayload(rest));
    // Admin-created accounts should be usable immediately, public registrations stay pending.
    const isAdminRequest = req.user && String(req.user.role).toLowerCase() === 'admin';
    staffUser.status = isAdminRequest ? 'verified' : 'pending';
    await staffUser.setPassword(password);
    await staffUser.save();

    let doctorProfile = null;
    if (staffUser.role === "doctor") {
      try {
        doctorProfile = await DoctorProfile.create(buildDoctorProfilePayload(staffUser._id, req.body));
      } catch (profileError) {
        await StaffUser.findByIdAndDelete(staffUser._id);
        throw profileError;
      }
    }

    return res.status(201).json({
      message:
        staffUser.role === "doctor"
          ? (isAdminRequest
              ? "Doctor account created by admin and profile created successfully"
              : "Doctor registered and profile created successfully")
          : (isAdminRequest
              ? "Staff user account created by admin successfully"
              : "Staff user created successfully"),
      staffUser,
      doctorProfile,
    });
  } catch (error) {
    console.error('createStaffUser error:', error);
    return res.status(500).json({
      message: "Failed to create staff user",
      error: error.message,
      stack: process.env.NODE_ENV === 'production' ? undefined : error.stack,
    });
  }
};

const loginStaffUser = async (req, res) => {
  try {
    if (!handleValidation(req, res)) return;

    const { login, password } = req.body;
    const staffUser = await StaffUser.findByLogin(login);

    if (!staffUser) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    if (!staffUser.isActive) {
      return res.status(403).json({ message: "Staff user is inactive" });
    }

    // block login until account is verified
    if (staffUser.status !== 'verified') {
      return res.status(403).json({ message: 'Account not verified. Please wait for admin approval.' });
    }

    const isMatch = await staffUser.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // EMS portals support all verified active staff roles.

    staffUser.lastLogin = new Date();
    await staffUser.save();

    const token = createToken(staffUser);
    const cookieMaxAge = parseExpiresToMs(process.env.JWT_EXPIRES_IN || "1d");
    const secureFlag =
      process.env.NODE_ENV === "production" &&
      String(process.env.SMTP_SECURE).toLowerCase() === "true";

    res.cookie("token", token, {
      httpOnly: true,
      secure: secureFlag,
      sameSite: "lax",
      maxAge: cookieMaxAge,
    });

    return res.status(200).json({
      message: "Staff logged in successfully",
      token,
      staffUser,
    });
  } catch (error) {
    console.error("loginStaffUser error:", error);
    return res.status(500).json({
      message: "Failed to login",
      error: error.message,
    });
  }
};

const logoutStaffUser = async (req, res) => {
  const secureFlag =
    process.env.NODE_ENV === "production" &&
    String(process.env.SMTP_SECURE).toLowerCase() === "true";

  res.clearCookie("token", {
    httpOnly: true,
    secure: secureFlag,
    sameSite: "lax",
  });

  return res.status(200).json({ message: "Staff logged out successfully" });
};

const getAllStaffUsers = async (req, res) => {
  try {
    const { role, isActive, search } = req.query;
    const filter = {};

    if (role) filter.role = role;
    if (typeof isActive !== "undefined") {
      filter.isActive = isActive === "true";
    }
    if (search) {
      const regex = new RegExp(search.trim(), "i");
      filter.$or = [
        { name: regex },
        { email: regex },
        { employeeId: regex },
        { phone: regex },
      ];
    }

    const staffUsers = await StaffUser.find(filter).sort({ createdAt: -1 });

    return res.status(200).json({
      count: staffUsers.length,
      staffUsers,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch staff users",
      error: error.message,
    });
  }
};

const getStaffUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const staffUser = await StaffUser.findById(id);

    if (!staffUser) {
      return res.status(404).json({ message: "Staff user not found" });
    }

    return res.status(200).json({ staffUser });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch staff user",
      error: error.message,
    });
  }
};

const getCurrentStaffUser = async (req, res) => {
  try {
    const userId = req.user && req.user.id;
    if (!userId) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const staffUser = await StaffUser.findById(userId);
    if (!staffUser) {
      return res.status(404).json({ message: "Staff user not found" });
    }

    return res.status(200).json({ staffUser });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch current staff user",
      error: error.message,
    });
  }
};

const updateStaffUser = async (req, res) => {
  try {
    if (!handleValidation(req, res)) return;

    const { id } = req.params;
    const { password, ...rest } = req.body;
    const staffUser = await StaffUser.findById(id);

    if (!staffUser) {
      return res.status(404).json({ message: "Staff user not found" });
    }

    if (rest.employeeId !== undefined) staffUser.employeeId = rest.employeeId;
    if (rest.name !== undefined) staffUser.name = rest.name;
    if (rest.email !== undefined) staffUser.email = rest.email;
    if (rest.role !== undefined) staffUser.role = rest.role;
    if (rest.phone !== undefined) staffUser.phone = rest.phone;
    if (rest.avatar !== undefined) staffUser.avatar = rest.avatar;
    if (typeof rest.isActive === "boolean") staffUser.isActive = rest.isActive;
      // allow updating verification status via admin/API
      if (typeof rest.status !== 'undefined') {
        const allowed = ['pending', 'verified', 'rejected'];
        if (!allowed.includes(rest.status)) {
          return res.status(400).json({ message: 'Invalid status value' });
        }
        staffUser.status = rest.status;
      }

    if (password) {
      await staffUser.setPassword(password);
    }

    await staffUser.save();

    return res.status(200).json({
      message: "Staff user updated successfully",
      staffUser,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to update staff user",
      error: error.message,
    });
  }
};

const deleteStaffUser = async (req, res) => {
  try {
    const { id } = req.params;
    const staffUser = await StaffUser.findByIdAndDelete(id);

    if (!staffUser) {
      return res.status(404).json({ message: "Staff user not found" });
    }

    return res.status(200).json({
      message: "Staff user deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to delete staff user",
      error: error.message,
    });
  }
};

module.exports = {
  createStaffUser,
  loginStaffUser,
  logoutStaffUser,
  getAllStaffUsers,
  getCurrentStaffUser,
  getStaffUserById,
  updateStaffUser,
  deleteStaffUser,
};
