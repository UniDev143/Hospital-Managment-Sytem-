// EMS controller for Attendance CRUD operations.
const Attendance = require('../../models/EMS/Attendance')
const { createCrudController } = require('./crudFactory')

module.exports = createCrudController({
  Model: Attendance,
  entityLabel: 'attendance',
  populate: ['staffUserId', 'shiftAssignmentId', 'departmentId', 'checkIn.recordedBy', 'checkOut.recordedBy'],
  defaultSort: { date: -1, createdAt: -1 },
})