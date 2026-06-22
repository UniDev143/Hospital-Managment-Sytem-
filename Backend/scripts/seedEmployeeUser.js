require('dotenv').config()
const mongoose = require('mongoose')

const StaffUser = require('../models/staffUser')
const Department = require('../models/EMS/Department')
const EmployeeProfile = require('../models/EMS/EmployeeProfile')

async function seedEmployeeUser() {
  await mongoose.connect(process.env.MONGO_URI)

  // Ensure a department exists for employee profile linkage.
  let department = await Department.findOne({ code: 'GEN' })
  if (!department) {
    department = await Department.create({
      name: 'General Services',
      code: 'GEN',
      description: 'General staff operations',
      floor: 'Ground',
      isActive: true,
    })
  }

  const email = 'employee1@hms.local'
  const employeeId = 'EMP001'

  let staffUser = await StaffUser.findOne({
    $or: [{ email }, { employeeId }],
  })

  if (!staffUser) {
    staffUser = new StaffUser({
      employeeId,
      name: 'Example Employee',
      email,
      role: 'nurse',
      phone: '03001110001',
      isActive: true,
      status: 'verified',
    })
  } else {
    staffUser.name = 'Example Employee'
    staffUser.email = email
    staffUser.employeeId = employeeId
    staffUser.role = 'nurse'
    staffUser.phone = '03001110001'
    staffUser.isActive = true
    staffUser.status = 'verified'
  }

  await staffUser.setPassword('12345')
  await staffUser.save()

  let employeeProfile = await EmployeeProfile.findOne({ staffUserId: staffUser._id })
  if (!employeeProfile) {
    employeeProfile = await EmployeeProfile.create({
      staffUserId: staffUser._id,
      departmentId: department._id,
      designation: 'Staff Nurse',
      employmentType: 'full_time',
      joiningDate: new Date('2026-06-01'),
      nurseProfile: {
        nursingLicenseNumber: 'RN-EXAMPLE-001',
        specialization: 'General Ward',
        yearsOfExperience: 2,
        ward: 'GW-1',
      },
      emergencyContact: {
        name: 'Sara Khan',
        relation: 'Sister',
        phone: '03002220002',
      },
      notes: 'Seeded demo employee profile',
    })
  } else {
    employeeProfile.departmentId = department._id
    employeeProfile.designation = 'Staff Nurse'
    employeeProfile.employmentType = 'full_time'
    employeeProfile.joiningDate = new Date('2026-06-01')
    employeeProfile.nurseProfile = {
      nursingLicenseNumber: 'RN-EXAMPLE-001',
      specialization: 'General Ward',
      yearsOfExperience: 2,
      ward: 'GW-1',
    }
    employeeProfile.emergencyContact = {
      name: 'Sara Khan',
      relation: 'Sister',
      phone: '03002220002',
    }
    employeeProfile.notes = 'Seeded demo employee profile'
    await employeeProfile.save()
  }

  console.log('Employee user ready:', {
    staffUserId: staffUser._id.toString(),
    profileId: employeeProfile._id.toString(),
    employeeId: staffUser.employeeId,
    email: staffUser.email,
    role: staffUser.role,
    status: staffUser.status,
    department: department.code,
  })

  await mongoose.disconnect()
}

seedEmployeeUser().catch(async (error) => {
  console.error('Failed to seed employee user:', error)
  try {
    await mongoose.disconnect()
  } catch {}
  process.exit(1)
})
