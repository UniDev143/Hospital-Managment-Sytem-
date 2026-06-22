require('dotenv').config()
const mongoose = require('mongoose')
const StaffUser = require('../models/staffUser')

async function seedAdminUser() {
  await mongoose.connect(process.env.MONGO_URI)

  const email = 'admin@hms.local'
  const employeeId = 'ADMIN001'

  let user = await StaffUser.findOne({
    $or: [{ email }, { employeeId }],
  })

  if (!user) {
    user = new StaffUser({
      employeeId,
      name: 'System Admin',
      email,
      role: 'admin',
      isActive: true,
      status: 'verified',
    })
  } else {
    user.name = 'System Admin'
    user.email = email
    user.employeeId = employeeId
    user.role = 'admin'
    user.isActive = true
    user.status = 'verified'
  }

  await user.setPassword('12345')
  await user.save()

  console.log('Admin user ready:', {
    id: user._id.toString(),
    email: user.email,
    employeeId: user.employeeId,
    role: user.role,
    status: user.status,
  })

  await mongoose.disconnect()
}

seedAdminUser().catch(async (error) => {
  console.error('Failed to seed admin user:', error)
  try {
    await mongoose.disconnect()
  } catch {}
  process.exit(1)
})
