require('dotenv').config()

const cors = require('cors')
const express = require('express')
const multer = require('multer')
const path = require('path')
const connectDB = require('./config/db')
const modelRoutes = require('./routes/modelRoutes')
const settingsRoutes = require('./routes/settingsRoutes')

const app = express()

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }))
app.use(express.json())
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

app.get('/api/health', (request, response) => {
  response.json({ message: 'API is running', database: 'connected' })
})

app.use('/api/models', modelRoutes)
app.use('/api/settings', settingsRoutes)

app.use((error, request, response, next) => {
  if (response.headersSent) {
    return next(error)
  }

  if (error instanceof multer.MulterError) {
    const statusCode = error.code === 'LIMIT_FILE_SIZE' ? 413 : 400
    return response.status(statusCode).json({ message: error.message })
  }

  if (error.type === 'entity.parse.failed') {
    return response.status(400).json({ message: 'The request body must contain valid JSON.' })
  }

  if (error.message === 'Only .glb and .gltf files are allowed.') {
    return response.status(400).json({ message: error.message })
  }

  console.error('API request failed:', error)
  response.status(500).json({ message: 'The server could not complete the request.' })
})

const port = process.env.PORT || 5000

async function startServer() {
  try {
    await connectDB()
    app.listen(port, () => {
      console.log(`Server is running at http://localhost:${port}`)
    })
  } catch (error) {
    console.error('Server could not start:', error.message)
    process.exit(1)
  }
}

startServer()
