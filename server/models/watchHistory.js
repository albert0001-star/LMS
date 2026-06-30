const mongoose = require('mongoose');
// models/WatchHistory.js
const watchHistorySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
  progress: { type: Number, default: 0 }, // Percentage 0-100
  lastWatched: { type: Date, default: Date.now }
});
// Ensure one record per user per course
watchHistorySchema.index({ userId: 1, courseId: 1 }, { unique: true });

module.exports = mongoose.model('WatchHistory', watchHistorySchema);