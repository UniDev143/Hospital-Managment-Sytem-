// models/User.js - Mongoose schema storing email, OTP hash, expiry and verification flag.
// Used by the auth flow to create/update users during OTP request and verification.
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
	{
		name: {
			type: String,
			trim: true,
			default: null,
		},
		email: {
			type: String,
			required: true,
			unique: true,
			lowercase: true,
			trim: true,
		},
		otp: {
			type: String,
			default: null,
		},
		otpExpiresAt: {
			type: Date,
			default: null,
		},
		isVerified: {
			type: Boolean,
			default: false,
		},
	},
	{
		timestamps: true,
	}
);

module.exports = mongoose.model("User", userSchema);
