const express = require('express')
const ViewerSettings = require('../models/ViewerSettings')

const router = express.Router()

router.post('/', async (request, response) => {
  const { backgroundColor, wireframe } = request.body || {}

  if (typeof backgroundColor !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(backgroundColor)) {
    return response.status(400).json({
      message: 'backgroundColor must be a six-digit hex color, such as #e8e4dc.',
    })
  }

  if (typeof wireframe !== 'boolean') {
    return response.status(400).json({ message: 'wireframe must be true or false.' })
  }

  const settings = await ViewerSettings.create({ backgroundColor, wireframe })
  response.status(201).json(settings)
})

router.get('/', async (request, response) => {
  const settings = await ViewerSettings.find().sort({ timestamp: -1 })
  response.json(settings)
})

module.exports = router
