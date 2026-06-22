// routes/staffRoutes.js - defines professional CRUD endpoints for staff users.
// Includes validation rules for create/update operations and keeps route handlers thin.
const express = require("express");
const { body, param, query } = require("express-validator");
const {
  createStaffUser,
  loginStaffUser,
  logoutStaffUser,
  getAllStaffUsers,
  getCurrentStaffUser,
  getStaffUserById,
  updateStaffUser,
  deleteStaffUser,
} = require("../controllers/staffController");
const authMiddleware = require("../middlewares/authMiddleware");
const { authorize } = require("../middlewares/roles");

const router = express.Router();

const staffCreateRules = [
  body("employeeId").isString().notEmpty().withMessage("employeeId is required"),
  body("name").isString().notEmpty().withMessage("name is required"),
  body("email").isEmail().withMessage("A valid email is required"),
  body("password").isString().isLength({ min: 6 }).withMessage("password must be at least 6 characters"),
  body("role")
    .isIn(["admin", "doctor", "nurse", "receptionist", "pharmacist", "lab_technician"])
    .withMessage("Invalid role"),
  body("doctorProfile").custom((value, { req }) => {
    if (req.body.role !== "doctor") return true;
    if (!value || typeof value !== "object") {
      throw new Error("doctorProfile is required for doctor registration");
    }

    if (!String(value.specialization || "").trim()) {
      throw new Error("doctorProfile.specialization is required");
    }

    if (!String(value.licenseNumber || "").trim()) {
      throw new Error("doctorProfile.licenseNumber is required");
    }

    if (typeof value.experienceYears !== "undefined") {
      const years = Number(value.experienceYears);
      if (!Number.isInteger(years) || years < 0) {
        throw new Error("doctorProfile.experienceYears must be a non-negative integer");
      }
    }

    if (typeof value.qualifications !== "undefined" && !Array.isArray(value.qualifications)) {
      throw new Error("doctorProfile.qualifications must be an array");
    }

    if (typeof value.bio !== "undefined" && typeof value.bio !== "string") {
      throw new Error("doctorProfile.bio must be a string");
    }

    if (
      typeof value.isAcceptingPatients !== "undefined" &&
      typeof value.isAcceptingPatients !== "boolean"
    ) {
      throw new Error("doctorProfile.isAcceptingPatients must be boolean");
    }

    return true;
  }),
];

const staffUpdateRules = [
  param("id").isMongoId().withMessage("Valid staff user id is required"),
  body("employeeId").optional().isString().notEmpty(),
  body("name").optional().isString().notEmpty(),
  body("email").optional().isEmail().withMessage("A valid email is required"),
  body("password").optional().isString().isLength({ min: 6 }).withMessage("password must be at least 6 characters"),
  body("role")
    .optional()
    .isIn(["admin", "doctor", "nurse", "receptionist", "pharmacist", "lab_technician"])
    .withMessage("Invalid role"),
  body("isActive").optional().isBoolean().withMessage("isActive must be boolean"),
];

const staffLoginRules = [
  body("login").isString().notEmpty().withMessage("login is required"),
  body("password").isString().notEmpty().withMessage("password is required"),
];

router.post("/", ...staffCreateRules, createStaffUser);
router.post("/admin/create", authMiddleware, authorize("admin"), ...staffCreateRules, createStaffUser);
router.post("/login", ...staffLoginRules, loginStaffUser);
router.post("/logout", logoutStaffUser);
router.get('/me', authMiddleware, getCurrentStaffUser);

router.get(
  "/",
  query("role").optional().isIn(["admin", "doctor", "nurse", "receptionist", "pharmacist", "lab_technician"]),
  query("isActive").optional().isBoolean(),
  query("search").optional().isString(),
  getAllStaffUsers
);

router.get(
  "/:id",
  param("id").isMongoId().withMessage("Valid staff user id is required"),
  getStaffUserById
);

router.put("/:id", ...staffUpdateRules, updateStaffUser);
router.delete(
  "/:id",
  param("id").isMongoId().withMessage("Valid staff user id is required"),
  deleteStaffUser
);

module.exports = router;
