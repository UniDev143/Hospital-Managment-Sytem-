const fs = require("fs");
const path = require("path");
const request = require("supertest");

const mockUserId = "507f1f77bcf86cd799439011";
const mockPatientId = "507f1f77bcf86cd799439012";
const mockGigId = "507f1f77bcf86cd799439013";
const mockAppointmentId = "507f1f77bcf86cd799439014";

const mockAuthMiddleware = (req, res, next) => {
  req.user = { id: mockUserId, email: "doctor@example.com" };
  next();
};

const mockStaffUser = {
  findOne: jest.fn(),
};

const mockDoctorProfile = {
  findOne: jest.fn(),
};

const mockDoctorGig = {
  create: jest.fn(),
  find: jest.fn(),
  findById: jest.fn(),
};

const mockAppointment = {
  create: jest.fn(),
  find: jest.fn(),
  findById: jest.fn(),
  findOne: jest.fn(),
  countDocuments: jest.fn(),
};

const mockPatient = {
  create: jest.fn(),
  find: jest.fn(),
  findOne: jest.fn(),
};

const mockUser = {
  findById: jest.fn(),
};

const mockMedicalReport = {
  insertMany: jest.fn(),
};

jest.mock("../middlewares/authMiddleware", () => mockAuthMiddleware);
jest.mock("../models/staffUser", () => mockStaffUser);
jest.mock("../models/doctors", () => mockDoctorProfile);
jest.mock("../models/DoctorGig", () => mockDoctorGig);
jest.mock("../models/Appointment", () => mockAppointment);
jest.mock("../models/patient", () => mockPatient);
jest.mock("../models/User", () => mockUser);
jest.mock("../models/MedicalReport", () => mockMedicalReport);

const app = require("../main");

const uploadDir = path.join(__dirname, "..", "uploads", "medical-reports");

const makeListQuery = (result) => {
  const query = {
    populate: jest.fn().mockReturnThis(),
    sort: jest.fn().mockResolvedValue(result),
  };

  return query;
};

const makePopulateChain = (result, populateCalls = 1) => {
  let calls = 0;
  const query = {
    populate: jest.fn().mockImplementation(() => {
      calls += 1;
      return calls >= populateCalls ? Promise.resolve(result) : query;
    }),
  };

  return query;
};

describe("new backend APIs", () => {
  beforeAll(() => {
    fs.rmSync(uploadDir, { recursive: true, force: true });
    fs.mkdirSync(uploadDir, { recursive: true });
  });

  afterAll(() => {
    fs.rmSync(path.join(__dirname, "..", "uploads"), { recursive: true, force: true });
  });

  beforeEach(() => {
    jest.clearAllMocks();

    mockStaffUser.findOne.mockResolvedValue({ _id: "staff-1", role: "doctor" });
    mockDoctorProfile.findOne.mockResolvedValue({
      _id: "doctor-profile-1",
      approved: true,
    });
    mockUser.findById.mockResolvedValue({ _id: mockUserId, email: "doctor@example.com" });
  });

  test("reads doctor gigs publicly", async () => {
    mockDoctorGig.find.mockReturnValue(makeListQuery([{ _id: "gig-1", title: "General" }]));

    const response = await request(app).get("/api/doctor-gigs");

    expect(response.status).toBe(200);
    expect(response.body.count).toBe(1);
    expect(response.body.doctorGigs[0].title).toBe("General");
  });

  test("creates, updates, reads, and deletes a doctor gig", async () => {
    mockDoctorGig.create.mockResolvedValue({ _id: "gig-1", title: "General Consultation" });

    const createResponse = await request(app)
      .post("/api/doctor-gigs")
      .send({
        title: "General Consultation",
        specialization: "General Physician",
        schedules: [
          { day: "Mon", startTime: "17:00", endTime: "19:00", maxPatients: 30 },
          { day: "Wed", startTime: "17:00", endTime: "19:00", maxPatients: 20 },
        ],
        days: ["Mon", "Wed"],
        startTime: "17:00",
        endTime: "19:00",
        slotDurationMinutes: 10,
        consultationFee: 500,
        roomNumber: "OPD-1",
      });

    expect(createResponse.status).toBe(201);
    expect(mockDoctorGig.create).toHaveBeenCalled();

    const gigRecord = {
      _id: "gig-1",
      doctorProfileId: { toString: () => "doctor-profile-1" },
      status: "active",
      days: ["Mon", "Wed"],
      startTime: "17:00",
      endTime: "19:00",
      slotDurationMinutes: 10,
      maxSlotsPerDay: 30,
      title: "General Consultation",
      specialization: "General Physician",
      consultationFee: 500,
      roomNumber: "OPD-1",
      schedules: [
        { day: "Mon", startTime: "17:00", endTime: "19:00", maxPatients: 30 },
        { day: "Wed", startTime: "17:00", endTime: "19:00", maxPatients: 20 },
      ],
      save: jest.fn().mockResolvedValue(true),
    };

    mockDoctorGig.findById.mockResolvedValueOnce(gigRecord);

    const updateResponse = await request(app)
      .put(`/api/doctor-gigs/${mockGigId}`)
      .send({
        title: "Updated Consultation",
        specialization: "General Physician",
        schedules: [
          { day: "Mon", startTime: "17:00", endTime: "19:00", maxPatients: 30 },
          { day: "Wed", startTime: "17:00", endTime: "19:00", maxPatients: 20 },
        ],
        days: ["Mon", "Wed"],
        startTime: "17:00",
        endTime: "19:00",
        slotDurationMinutes: 10,
        consultationFee: 500,
        roomNumber: "OPD-1",
      });

    expect(updateResponse.status).toBe(200);
    expect(gigRecord.save).toHaveBeenCalled();

    mockDoctorGig.findById.mockReturnValueOnce(
      makePopulateChain({
        _id: mockGigId,
        title: "Updated Consultation",
      })
    );

    const readResponse = await request(app).get(`/api/doctor-gigs/${mockGigId}`);
    expect(readResponse.status).toBe(200);
    expect(readResponse.body.doctorGig.title).toBe("Updated Consultation");

    mockDoctorGig.findById.mockResolvedValueOnce(gigRecord);

    const deleteResponse = await request(app).delete(`/api/doctor-gigs/${mockGigId}`);
    expect(deleteResponse.status).toBe(200);
    expect(gigRecord.status).toBe("deleted");
  });

  test("creates a patient with uploaded medical reports", async () => {
    const savedPatient = {
      _id: mockPatientId,
      medicalReports: [],
      save: jest.fn().mockResolvedValue(true),
    };

    mockPatient.create.mockResolvedValue(savedPatient);
    mockMedicalReport.insertMany.mockResolvedValue([
      { _id: "report-1", reportUrl: "http://localhost/uploads/medical-reports/report-1.pdf" },
    ]);

    const response = await request(app)
      .post("/api/patients")
      .field("name", "John Doe")
      .field("gender", "male")
      .field("dob", "1990-01-01")
      .field("relation", "myself")
      .field("reportTitle", "Blood Test")
      .field("reportType", "pdf")
      .field("reportNotes", "First visit report")
      .attach("medicalReports", Buffer.from("fake-pdf-content"), "report.pdf");

    expect(response.status).toBe(201);
    expect(mockMedicalReport.insertMany).toHaveBeenCalledTimes(1);
    expect(savedPatient.save).toHaveBeenCalled();
    expect(response.body.patient.medicalReports).toEqual(["report-1"]);
  });

  test("reads patient records and appointment payloads with reports", async () => {
    mockPatient.find.mockReturnValue(
      makeListQuery([
        {
          _id: mockPatientId,
          name: "John Doe",
          medicalReports: [{ _id: "report-1", reportUrl: "http://localhost/uploads/medical-reports/report-1.pdf" }],
        },
      ])
    );

    const myPatientsResponse = await request(app).get("/api/patients/mine");
    expect(myPatientsResponse.status).toBe(200);
    expect(myPatientsResponse.body.patients[0].medicalReports[0].reportUrl).toContain("/uploads/medical-reports/");

    mockPatient.findOne.mockReturnValue(
      makePopulateChain(
        {
          _id: "patient-1",
          name: "John Doe",
          medicalReports: [{ _id: "report-1", reportUrl: "http://localhost/uploads/medical-reports/report-1.pdf" }],
        },
        1
      )
    );

    const patientByIdResponse = await request(app).get(`/api/patients/${mockPatientId}`);
    expect(patientByIdResponse.status).toBe(200);
    expect(patientByIdResponse.body.patient.medicalReports[0]._id).toBe("report-1");

    mockDoctorGig.findById.mockResolvedValue({
      _id: mockGigId,
      status: "active",
      doctorProfileId: "doctor-profile-1",
      consultationFee: 500,
      roomNumber: "OPD-1",
      schedules: [{ day: "Wed", startTime: "17:00", endTime: "19:00", maxPatients: 20 }],
    });
    mockAppointment.countDocuments.mockResolvedValue(0);
    mockAppointment.create.mockResolvedValue({ _id: "appointment-1" });
    mockAppointment.findById.mockReturnValue(
      makePopulateChain(
        {
          _id: mockAppointmentId,
          patientId: {
            _id: mockPatientId,
            medicalReports: [{ _id: "report-1", reportUrl: "http://localhost/uploads/medical-reports/report-1.pdf" }],
          },
        },
        3
      )
    );

    const appointmentCreateResponse = await request(app)
      .post("/api/appointments")
      .send({
        patientId: mockPatientId,
        gigId: mockGigId,
        appointmentDate: "2026-06-03",
        appointmentTime: "17:20",
        reasonForVisit: "Checkup",
      });

    expect(appointmentCreateResponse.status).toBe(201);
    expect(appointmentCreateResponse.body.appointment.patientId.medicalReports[0]._id).toBe("report-1");
  });

  test("reads and cancels appointments for the logged-in user", async () => {
    mockAppointment.find.mockReturnValue(
      makeListQuery([
        {
          _id: mockAppointmentId,
          status: "unconfirmed",
          patientId: { _id: mockPatientId, medicalReports: [] },
        },
      ])
    );

    const mineResponse = await request(app).get("/api/appointments/mine");
    expect(mineResponse.status).toBe(200);
    expect(mineResponse.body.count).toBe(1);

    mockAppointment.findOne.mockReturnValue(
      makePopulateChain(
        {
          _id: mockAppointmentId,
          status: "unconfirmed",
          save: jest.fn().mockResolvedValue(true),
        },
        3
      )
    );

    const byIdResponse = await request(app).get(`/api/appointments/${mockAppointmentId}`);
    expect(byIdResponse.status).toBe(200);
    expect(byIdResponse.body.appointment._id).toBe(mockAppointmentId);

    const appointmentRecord = {
      _id: mockAppointmentId,
      status: "unconfirmed",
      cancelledBy: null,
      save: jest.fn().mockResolvedValue(true),
    };
    mockAppointment.findOne.mockResolvedValueOnce(appointmentRecord);

    const deleteResponse = await request(app).delete(`/api/appointments/${mockAppointmentId}`);
    expect(deleteResponse.status).toBe(200);
    expect(appointmentRecord.status).toBe("cancelled");
    expect(appointmentRecord.cancelledBy).toBe("patient");
  });
});