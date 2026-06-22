const mongoose = require('mongoose');

const EventSchema = new mongoose.Schema({
  sessionId: {
    type: String,
    required: true,
    index: true
  },
  eventType: {
    type: String,
    enum: ['page_view', 'click'],
    required: true,
    index: true
  },
  url: {
    type: String,
    required: true,
    index: true
  },
  timestamp: {
    type: Date,
    default: Date.now,
    index: true
  },
  clickX: {
    type: Number,
    default: null
  },
  clickY: {
    type: Number,
    default: null
  },
  screenWidth: {
    type: Number,
    default: null
  },
  screenHeight: {
    type: Number,
    default: null
  },
  userAgent: {
    type: String,
    default: ''
  },
  elementSelector: {
    type: String,
    default: ''
  },
  elementText: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Event', EventSchema);
