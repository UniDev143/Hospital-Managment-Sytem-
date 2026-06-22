// models/patient.js - stores patient details for HMS and links each record to a User.
// One user can have multiple patient records, and each record includes a required relation field.
const mongoose = require("mongoose");

const patientSchema = new mongoose.Schema(
	{
		userId: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "User",
			required: true,
			index: true,
		},
		name: {
			type: String,
			trim: true,
			required: true,
		},

		email: {
			type: String,
			trim: true,
			lowercase: true,
		},
		phone: {
			type: String,
			trim: true,
		},
		gender: {
			type: String,
			enum: ["male", "female", "other"],
			required: true,
		},
		dob: {
			type: Date,
			required: true,
		},
		relation: {
			type: String,
			enum: ["myself", "other"],
			required: true,
		},
		relationType: {
			type: String,
			trim: true,
			default: null,
			required: function () {
				return this.relation === "other";
			},
		},
		address: {
			type: String,
			trim: true,
			default: null,
		},
		bloodGroup: {
			type: String,
			trim: true,
			default: null,
		},
		allergies: [
			{
				type: String,
				trim: true,
			},
		],
		medicalReports: [
			{
				type: mongoose.Schema.Types.ObjectId,
				ref: "MedicalReport",
			},
		],
		emergencyContact: {
			type: String,
			trim: true,
			default: null,
		},
		isActive: {
			type: Boolean,
			default: true,
		},
	},
	{
		timestamps: true,
	}
);

module.exports = mongoose.models.Patient || mongoose.model("Patient", patientSchema);
