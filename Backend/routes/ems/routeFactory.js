const express = require('express')

const createCrudRouter = ({ controller, createRules = [], updateRules = [], listRules = [], idRules = [] }) => {
  const router = express.Router()

  router.post('/', ...createRules, controller.createOne) //ye route createRules middleware ko use karta hai, jo ki request body ke validation ke liye hai. Agar validation fail hota hai, toh ye automatically 400 Bad Request response bhejega aur controller.createOne ko call nahi karega.
  router.get('/', ...listRules, controller.getAll)
  router.get('/:id', ...idRules, controller.getById)
  router.put('/:id', ...idRules, ...updateRules, controller.updateById)
  router.delete('/:id', ...idRules, controller.deleteById)

  return router
}

module.exports = {
  createCrudRouter,
}