// EMS controller for Department CRUD operations.
const Department = require('../../models/EMS/Department')
const { createCrudController } = require('./crudFactory')

module.exports = createCrudController({
  Model: Department,
  entityLabel: 'department',
  populate: ['headStaffUserId'],
})