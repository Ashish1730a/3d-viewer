const crypto = require('crypto')
const express = require('express')
const fs = require('fs')
const multer = require('multer')
const path = require('path')

const router = express.Router()
const uploadDirectory = path.join(__dirname, '..', 'uploads')
fs.mkdirSync(uploadDirectory, { recursive: true })

const allowedMimeTypes = {
  '.glb': ['model/gltf-binary', 'application/octet-stream'],
  '.gltf': ['model/gltf+json', 'application/json', 'application/octet-stream'],
}

const storage = multer.diskStorage({
  destination(request, file, callback) {
    callback(null, uploadDirectory)
  },
  filename(request, file, callback) {
    const extension = path.extname(file.originalname).toLowerCase()
    callback(null, `${crypto.randomUUID()}${extension}`)
  },
})

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter(request, file, callback) {
    const extension = path.extname(file.originalname).toLowerCase()
    const supportedTypes = allowedMimeTypes[extension]

    if (!supportedTypes || !supportedTypes.includes(file.mimetype)) {
      return callback(new Error('Only .glb and .gltf files are allowed.'))
    }

    callback(null, true)
  },
})

router.post('/upload', upload.single('model'), (request, response) => {
  if (!request.file) {
    return response.status(400).json({ message: 'Choose a GLB or GLTF file to upload.' })
  }

  const fileUrl = `${request.protocol}://${request.get('host')}/uploads/${request.file.filename}`

  response.status(201).json({
    message: 'Model uploaded successfully.',
    filename: request.file.filename,
    url: fileUrl,
  })
})

module.exports = router
