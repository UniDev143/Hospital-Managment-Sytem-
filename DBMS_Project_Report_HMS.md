# 1. Title Page

**Project Title:** Hospital Management System (HMS)  
**Subject:** Database Management Systems (DBMS)  
**Submitted By:** [Your Name]  
**Roll Number:** [Your Roll Number]  
**Program:** [BSCS / BSSE / etc.]  
**Semester:** [Semester]  
**Instructor:** [Instructor Name]  
**Department:** [Department Name]  
**Institution:** [University Name]  
**Submission Date:** [Date]

---

# 2. Acknowledgment

I would like to express my sincere gratitude to my DBMS instructor for guidance, feedback, and encouragement throughout this project. I also thank my classmates and team members for collaboration, testing support, and helpful suggestions. This project improved my practical understanding of data modeling, indexing, access control, and full-stack integration with a real-world hospital workflow.

---

# 3. Abstract

This project presents a full-stack **Hospital Management System (HMS)** designed to manage clinical and administrative workflows such as patient records, doctor scheduling, appointments, lab reports, staff management, and employee operations (EMS). The backend is implemented using **Node.js, Express, and MongoDB (Mongoose)**, while separate role-based frontends are implemented using **React + Vite** for Admin, Employee, and User portals.

From a DBMS perspective, the system applies schema design, entity relationships, indexing, validation, role-based data access, and performance/security controls (rate limiting and authentication). Key entities include User, StaffUser, Patient, DoctorProfile, DoctorGig, Appointment, Chat, Report, and EMS entities (Department, EmployeeProfile, Shift, ShiftAssignment, Attendance, SalaryStructure, PayrollRecord). The final system demonstrates practical DBMS concepts for transactional workflows and scalable multi-role access.

---

# 4. Table of Contents

1. Title Page  
2. Acknowledgment  
3. Abstract  
4. Table of Contents  
5. List of Tables  
6. Chapter 1: Introduction  
7. Chapter 2: Requirements Analysis  
   - 2.1 Target Audience  
   - 2.2 User Needs  
   - 2.3 Desired Features  
8. Chapter 3: System Design  
   - 3.1 Application Architecture  
   - 3.2 Frontend Design  
   - 3.3 Backend Design  
9. Chapter 4: Implementation  
   - 4.1 Tools and Technologies Used  
   - 4.2 Key Functionalities Implemented  
   - 4.3 DBMS Concepts Used  
10. Chapter 5: Testing  
   - 5.1 Testing Strategy  
   - 5.2 Bug Fixes  
   - 5.3 Test Results  
11. Chapter 6: Conclusion & Future Work

---

# 5. List of Tables

## 5.1 Database Collections (Logical Tables)

| Table No. | Collection Name | Purpose |
|---|---|---|
| T1 | `users` | Patient-side user accounts and authentication |
| T2 | `staffusers` | Staff/admin accounts with role and verification status |
| T3 | `patients` | Patient demographic and medical profile data |
| T4 | `doctors` (DoctorProfile) | Doctor-specific professional profile |
| T5 | `doctorgigs` | Doctor availability/schedule offerings |
| T6 | `appointments` | Bookings linking patient, doctor, gig, date/time |
| T7 | `chats` | Doctor-patient conversation threads and messages |
| T8 | `reports` | Lab report file metadata and ownership |
| T9 | `departments` | EMS department master data |
| T10 | `employeeprofiles` | HR profile linked to staff users |
| T11 | `shifts` | Shift templates and role eligibility |
| T12 | `shiftassignments` | Staff shift allocation by date |
| T13 | `attendances` | Staff attendance records |
| T14 | `salarystructures` | Salary configuration by staff |
| T15 | `payrollrecords` | Monthly payroll computations |

## 5.2 Important Indexes

| Index No. | Collection | Index |
|---|---|---|
| I1 | `appointments` | unique partial index on `(gigId, gigScheduleDay, appointmentDate, appointmentTime)` excluding cancelled |
| I2 | `appointments` | index on `(doctorProfileId, appointmentDate)` |
| I3 | `appointments` | index on `(status, aiCall.nextRetryAt)` |
| I4 | `chats` | unique index on `(doctorProfileId, patientId)` |
| I5 | `employeeprofiles` | unique/indexed `staffUserId`, indexed `departmentId` |
| I6 | `staffusers` | unique `employeeId`, unique `email` |
| I7 | `departments` | unique `name`, unique `code` |

---

# 6. Chapter 1: Introduction

Healthcare institutions require reliable and secure systems to manage patient and staff workflows. Manual systems or isolated software modules lead to data inconsistency, scheduling conflicts, and operational delays. The Hospital Management System (HMS) in this project addresses these issues by centralizing core entities and processes into one integrated platform.

The system supports:
- Patient profile management
- Doctor scheduling and appointment booking
- Lab report upload and retrieval
- Role-based communication (chat)
- Employee management operations (EMS)
- Admin-controlled staff account creation and verification

This project is focused on practical DBMS principles: designing schemas, enforcing constraints, optimizing access through indexes, and protecting data with authentication/authorization.

---

# 7. Chapter 2: Requirements Analysis

## 2.1 Target Audience

- Hospital administrators
- Doctors and clinical staff
- Lab technicians
- Reception/operations staff
- Patients/users
- HR and payroll managers

## 2.2 User Needs

- Admin needs centralized control over staff accounts, departments, payroll, and access rights.
- Doctors need patient data visibility, scheduling, and appointment tracking.
- Lab technicians need patient search and secure report upload.
- Employees need access to attendance, shifts, and payroll details.
- Patients need profile management, appointment booking, and report access.

## 2.3 Desired Features

- Multi-role authentication (admin, doctor, nurse, receptionist, pharmacist, lab_technician, patient)
- Secure role-based API authorization
- Appointment lifecycle management
- Doctor-patient chat with persistent message history
- Cloud-based lab report document storage
- EMS module for HR and payroll workflows
- Admin ability to create employee credentials and activate login accounts

---

# 8. Chapter 3: System Design

## 3.1 Application Architecture

The project uses a modular client-server architecture:

- **Backend:** Express API server + MongoDB data layer
- **Frontend Apps:** Separate React portals for Admin, Employee, and User workflows
- **Storage Services:** MongoDB for structured data; Cloudinary for lab report files
- **Realtime Communication:** Socket.IO for chat features

Request flow:
1. Client sends authenticated API request with cookie-based session.
2. Express middleware validates JWT and role permissions.
3. Controllers execute Mongoose operations.
4. Response is returned to role-specific frontend.

## 3.2 Frontend Design

The UI is separated by user role to reduce complexity and improve security:

- **Admin Frontend**
  - Resource manager pages for EMS entities
  - Staff account creation page
  - Dashboard navigation by role
- **Employee Frontend**
  - Attendance, shift, payroll views
- **User Frontend**
  - Patient profile, appointments, reports

Key frontend characteristics:
- React Router route guards
- Axios-based API client with credentials
- Role-based navigation menus
- Structured forms and tabular records UI

## 3.3 Backend Design

Backend modules:
- Authentication middleware and JWT cookies
- Role authorization middleware
- Controllers by domain (`auth`, `staff`, `patient`, `doctor`, `appointment`, `chat`, `lab`, `ems`)
- EMS CRUD architecture with modular per-model controllers/routes

Database design principles applied:
- ObjectId references between collections for relationships
- Validation with schema constraints and enums
- Uniqueness for identity fields (`employeeId`, `email`, department code/name)
- Indexes for fast search and conflict prevention

---

# 9. Chapter 4: Implementation

## 4.1 Tools and Technologies Used

### Backend
- Node.js
- Express.js
- MongoDB + Mongoose
- express-validator
- JWT + cookie-parser
- bcryptjs
- express-rate-limit
- Socket.IO
- Multer + Cloudinary

### Frontend
- React.js
- Vite
- React Router
- Axios
- Tailwind CSS (in selected portals)

### Testing/Dev Tools
- Jest
- Supertest
- Nodemon
- ESLint / Prettier

## 4.2 Key Functionalities Implemented

- Role-based login for staff and users
- Admin-controlled staff account creation
- Staff status workflow (`pending`, `verified`, `rejected`)
- Patient registration and profile management
- Doctor gig publishing and appointment booking
- Unique-slot protection against double booking
- Lab report upload (with cloud storage metadata)
- Report retrieval for authorized roles
- Real-time and persisted chat data
- Full EMS module:
  - Department management
  - Employee profile management
  - Shift templates and assignments
  - Attendance tracking
  - Salary structure and payroll records

## 4.3 DBMS Concepts Used

1. **Entity-Relationship Mapping**  
   Collections are normalized into separate entities (users, patients, appointments, departments, payroll, etc.) with ObjectId references.

2. **Normalization**  
   Reusable data (departments, shifts, salary structures) is separated to reduce redundancy.

3. **Constraints and Validation**  
   Enums, required fields, and custom validation rules enforce data correctness.

4. **Primary and Candidate Keys**  
   Mongo `_id` acts as primary key; unique constraints on selected business fields act as candidate keys.

5. **Indexing and Query Optimization**  
   Compound and partial indexes support efficient lookup and conflict prevention.

6. **Access Control and Security at Data Layer**  
   JWT auth + role middleware controls read/write operations by role.

7. **Consistency in Multi-Module Workflows**  
   Appointment, chat, and report modules are linked via references to keep records consistent.

---

# 10. Chapter 5: Testing

## 5.1 Testing Strategy

- **Unit/Integration testing** for APIs using Jest and Supertest
- **Manual endpoint testing** using Postman
- **Frontend functional testing** through role-based user flows
- **Schema and validation checks** for required fields and enum constraints
- **Authentication/authorization tests** for protected endpoints

## 5.2 Bug Fixes

The following major issues were identified and fixed:
- CORS origin mismatch across multiple frontend ports
- Cloudinary configuration issue (`Invalid cloud_name`) by correcting environment handling
- Role-gate inconsistency in staff login flow
- React rendering errors caused by object rendering in table cells
- Rate limit 429 spikes in development due to high request burst and strict mode
- Admin staff account creation validation issues for doctor profiles

## 5.3 Test Results

- Backend modules loaded successfully after route/controller additions.
- Admin and Employee frontends built successfully with Vite production build.
- Staff/admin seed and employee seed scripts executed successfully.
- API behavior validated for:
  - EMS CRUD operations
  - Staff login and role checks
  - Lab report upload/search/read workflows

Overall, system behavior was stable under tested workflows, with resolved critical defects.

---

# 11. Chapter 6: Conclusion & Future Work

## Conclusion

This DBMS project successfully demonstrates the design and implementation of a practical Hospital Management System using real-world workflows and constraints. The system combines role-based access control, structured data modeling, indexing, and modular architecture to support both clinical and administrative processes.

The project meets core DBMS learning objectives:
- Data modeling and relationship design
- Constraints and validation
- Query optimization through indexing
- Secure and role-aware data access
- Integration of multiple modules over a shared data model

## Future Work

- Add graphical analytics dashboards for operations and finance
- Implement audit logs for sensitive data changes
- Add soft-delete and archival policies for long-term data governance
- Introduce transactional safeguards for multi-step payroll operations
- Add automated backup and recovery procedures
- Integrate notification and reminder systems for appointments and reports
- Expand reporting module with advanced filtering and export (PDF/Excel)

---

## Appendix (Optional)

You may attach:
- ER diagram screenshot
- API endpoint table
- Sample test cases and outputs
- Deployment screenshots (Admin/User/Employee panels)
- Sample seeded records (admin/staff/employee)
