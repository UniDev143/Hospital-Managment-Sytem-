// main.js - starts the Express server, connects to MongoDB, and mounts API routes.
// It also sets up common middleware (security, logging, compression, rate limiting).
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const compression = require("compression");
const rateLimit = require("express-rate-limit");
const cookieParser = require("cookie-parser");
const path = require("path");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const patientRoutes = require("./routes/patientRoutes");
const staffRoutes = require("./routes/staffRoutes");
const doctorRoutes = require("./routes/doctorRoutes");
const doctorGigRoutes = require("./routes/doctorGigRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");
const medicalRecordRoutes = require("./routes/medicalRecords");
const patentSearchRoutes = require("./routes/patientSearch");
const chatRoutes = require("./routes/chatRoutes");
const labReportsRoutes = require("./routes/labReportsRoutes");
const emsRoutes = require("./routes/emsRoutes");
const cloudinary = require('cloudinary').v2;

const app = express();
const http = require('http');
const { Server } = require('socket.io');
const PORT = process.env.PORT || 5000;
const corsOrigins = (process.env.CORS_ORIGIN || "http://localhost:5173, http://localhost:5177, http://localhost:5176, http://localhost:5175, http://localhost:5174")
  .split(",")
  .map((origin) => origin.trim().replace(/\/$/, ""))
  .filter(Boolean);

app.use(
  cors({
    origin: corsOrigins,
    credentials: true,
  })
);
app.use(helmet());
app.use(compression());
app.use(morgan("dev"));
app.use(cookieParser());
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
const isDev = process.env.NODE_ENV !== "production";
const rateLimitWindowMs = Number(process.env.RATE_LIMIT_WINDOW_MS || 15 * 60 * 1000);
const rateLimitMax = Number(process.env.RATE_LIMIT_MAX || (isDev ? 2000 : 100));

app.use(
  rateLimit({
    windowMs: rateLimitWindowMs,
    limit: rateLimitMax,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: "Too many requests, please try again later." },
    // In local development, avoid blocking localhost traffic while UI makes many parallel calls.
    skip: (req) => {
      if (!isDev) return false;
      const localIps = ["127.0.0.1", "::1", "::ffff:127.0.0.1"];
      return localIps.includes(req.ip);
    },
  })
);

app.get("/", (req, res) => {
  res.json({ message: "Backend is running" });
});

app.use("/api/auth", authRoutes);
// http://localhost:5000/api/auth/verify-otp
// http://localhost:5000/api/auth/request-otp

app.use("/api/patients", patientRoutes);
// http://localhost:5000/api/patients - POST to create a patient record for the logged-in user (with optional medical report uploads)
//http://localhost:5000/api/patients/mine 
//http://localhost:5000/api/patients/:id

app.use("/api/staff", staffRoutes);
// http://localhost:5000/api/staff
// http://localhost:5000/api/staff/:id

app.use("/api/doctors", doctorRoutes);
// http://localhost:5000/api/doctors
// http://localhost:5000/api/doctors/:id

app.use("/api/doctor-gigs", doctorGigRoutes);
// http://localhost:5000/api/doctor-gigs
// http://localhost:5000/api/doctor-gigs/:id

app.use("/api/appointments", appointmentRoutes);
// http://localhost:5000/api/appointments
// http://localhost:5000/api/appointments/mine
// http://localhost:5000/api/appointments/:id


app.use("/api/medical-records", medicalRecordRoutes);
// http://localhost:5000/api/medical-records/patient/search?q=John
// http://localhost:5000/api/medical-records/patient/:patientId/quick-view
// http://localhost:5000/api/medical-records/:visitId

app.use("/api/patient-search", patentSearchRoutes);
// http://localhost:5000/api/patient-search/search?name=John&fatherName=Ali
// http://localhost:5000/api/patient-search/:patientId/quick-view

app.use('/api/chats', chatRoutes);
app.use('/api/lab', labReportsRoutes);
app.use('/api/ems', emsRoutes);

// configure cloudinary if env vars provided (CLOUDINARY_URL or individual vars)
if (process.env.CLOUDINARY_URL || (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY)) {
  try {
    if (process.env.CLOUDINARY_URL) {
      cloudinary.config({ cloudinary_url: process.env.CLOUDINARY_URL });
    } else {
      cloudinary.config({
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
        api_key: process.env.CLOUDINARY_API_KEY,
        api_secret: process.env.CLOUDINARY_API_SECRET,
      });
    }
    console.log('Cloudinary configured')
  } catch (err) {
    console.error('Failed to configure Cloudinary', err)
  }
}
// http://localhost:5000/api/chats  (POST send message / create chat)
// http://localhost:5000/api/chats/mine  (GET list chats for current user)
// http://localhost:5000/api/chats/:id (GET chat with messages)
const startServer = async () => {
  await connectDB();

  const server = http.createServer(app);

  // Setup Socket.IO
  const io = new Server(server, {
    cors: {
      origin: corsOrigins,
      credentials: true,
    },
  });

  // Lazy-require the socket handlers to avoid circular requires
  try {
    require('./sockets/chatSocket')(io);
    console.log('Socket.IO chat handlers attached');
  } catch (err) {
    console.error('Failed to attach socket handlers:', err);
  }

  server.listen(PORT, () => {
    console.log(`Server started on http://localhost:${PORT}`);
  });
};

if (require.main === module) {
  startServer();
}

module.exports = app;
