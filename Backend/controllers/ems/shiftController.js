// EMS controller for Shift CRUD operations.
const Shift = require('../../models/EMS/Shift')
const { createCrudController } = require('./crudFactory')

module.exports = createCrudController({
  Model: Shift,
  entityLabel: 'shift',
})