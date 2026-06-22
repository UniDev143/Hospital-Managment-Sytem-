// EMS controller for ShiftAssignment CRUD operations.
const ShiftAssignment = require('../../models/EMS/ShiftAssignment')
const { createCrudController } = require('./crudFactory')

module.exports = createCrudController({
  Model: ShiftAssignment,
  entityLabel: 'shiftAssignment',
  populate: ['staffUserId', 'departmentId', 'shiftId', 'assignedBy', 'swappedWithStaffUserId'],
  defaultSort: { date: -1, createdAt: -1 },
})