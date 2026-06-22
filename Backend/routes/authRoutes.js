// routes/authRoutes.js - defines authentication HTTP endpoints and validation rules.
// Connects each route (request-otp, verify-otp, status) to the corresponding controller.
const express = require("express");
const { body, query } = require("express-validator");
const { requestOtp, verifyOtp, authStatus, getCurrentUser, logout } = require("../controllers/authController");
const authMiddleware = require("../middlewares/authMiddleware");

const router = express.Router();

router.post(
  "/request-otp",
  [
    body("email").isEmail().withMessage("A valid email is required"),
    body("name").optional({ nullable: true, checkFalsy: true }).trim(),
  ],
  requestOtp
);

router.post(
  "/verify-otp",
  [
    body("email").isEmail().withMessage("A valid email is required"),
    body("otp").isLength({ min: 6, max: 6 }).withMessage("OTP must be 6 digits"),
  ],
  verifyOtp
);

router.get(
  "/status",
  [query("email").isEmail().withMessage("A valid email is required")],
  authStatus
);

router.get('/me', authMiddleware, getCurrentUser);

router.post("/logout", logout);

module.exports = router;
