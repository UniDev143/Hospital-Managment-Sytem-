const { validationResult } = require('express-validator')

const handleValidation = (req, res) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() })
    return false
  }
  return true
}

const handleError = (res, error, fallbackMessage) => {
  if (error?.code === 11000) {
    return res.status(409).json({
      message: 'Record already exists',
      error: error.message,
    })
  }

  return res.status(500).json({
    message: fallbackMessage,
    error: error.message,
  })
}

const createCrudController = ({ Model, entityLabel, populate = [], defaultSort = { createdAt: -1 } }) => {
  const applyPopulation = (query) => {
    if (!Array.isArray(populate) || populate.length === 0) return query
    return populate.reduce((currentQuery, field) => currentQuery.populate(field), query)
  }

  const createOne = async (req, res) => {
    try {
      if (!handleValidation(req, res)) return
      const doc = await Model.create(req.body)
      const created = await applyPopulation(Model.findById(doc._id))
      return res.status(201).json({ message: `${entityLabel} created successfully`, [entityLabel]: created })
    } catch (error) {
      return handleError(res, error, `Failed to create ${entityLabel}`)
    }
  }

  const getAll = async (req, res) => {
    try {
      const filter = { ...req.query }
      const docs = await applyPopulation(Model.find(filter)).sort(defaultSort)
      return res.status(200).json({ count: docs.length, [`${entityLabel}s`]: docs })
    } catch (error) {
      return handleError(res, error, `Failed to fetch ${entityLabel}s`)
    }
  }

  const getById = async (req, res) => {
    try {
      if (!handleValidation(req, res)) return
      const doc = await applyPopulation(Model.findById(req.params.id))
      if (!doc) {
        return res.status(404).json({ message: `${entityLabel} not found` })
      }
      return res.status(200).json({ [entityLabel]: doc })
    } catch (error) {
      return handleError(res, error, `Failed to fetch ${entityLabel}`)
    }
  }

  const updateById = async (req, res) => {
    try {
      if (!handleValidation(req, res)) return
      const doc = await applyPopulation(
        Model.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
      )
      if (!doc) {
        return res.status(404).json({ message: `${entityLabel} not found` })
      }
      return res.status(200).json({ message: `${entityLabel} updated successfully`, [entityLabel]: doc })
    } catch (error) {
      return handleError(res, error, `Failed to update ${entityLabel}`)
    }
  }

  const deleteById = async (req, res) => {
    try {
      if (!handleValidation(req, res)) return
      const doc = await Model.findByIdAndDelete(req.params.id)
      if (!doc) {
        return res.status(404).json({ message: `${entityLabel} not found` })
      }
      return res.status(200).json({ message: `${entityLabel} deleted successfully` })
    } catch (error) {
      return handleError(res, error, `Failed to delete ${entityLabel}`)
    }
  }

  return {
    createOne,
    getAll,
    getById,
    updateById,
    deleteById,
  }
}

module.exports = {
  createCrudController,
}