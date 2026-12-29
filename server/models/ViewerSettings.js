const mongoose = require('mongoose')

const viewerSettingsSchema = new mongoose.Schema({
  backgroundColor: {
    type: String,
    required: true,
    match: /^#[0-9a-fA-F]{6}$/,
  },
  wireframe: {
    type: Boolean,
    required: true,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
})

module.exports = mongoose.model('ViewerSettings', viewerSettingsSchema)
