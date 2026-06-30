// server/server.js
require('dotenv').config(); // MUST BE AT THE VERY TOP to read .env file

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const path = require('path');
const multer = require('multer');

// Import our routes
const courseRoutes = require('./routes/courseRoutes');
const authRoutes = require('./routes/authRoutes');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Database Connection
mongoose.connect('mongodb://127.0.0.1:27017/lms-database')
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

// Route Setup
app.use('/api/courses', courseRoutes);
app.use('/api/auth', authRoutes);

// Debug endpoint — visit http://localhost:5000/api/debug to test
app.get('/api/debug', async (req, res) => {
  try {
    const Course = require('./models/Course');
    const allCourses = await Course.find().lean();
    res.json({
      message: 'Debug info',
      serverTime: new Date().toISOString(),
      totalCourses: allCourses.length,
      courses: allCourses.map(c => ({
        _id: c._id,
        title: c.title,
        type: c.type,
        subject: c.subject,
        program: c.program,
        fileUrl: c.fileUrl,
        instructorId: c.instructorId,
        instructorIdType: typeof c.instructorId,
      }))
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// IMPORTANT: Global error handler for Multer and other errors
// This catches multer file filter errors, file size errors, etc.
app.use((err, req, res, next) => {
  console.error('🔴 Global error handler caught:', err.message);
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ error: `File upload error: ${err.message}` });
  }
  if (err.message && err.message.includes('Unsupported file type')) {
    return res.status(400).json({ error: err.message });
  }
  res.status(500).json({ error: err.message || 'Internal server error' });
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server is running on port ${PORT}`);
  console.log(`📋 Debug endpoint: http://localhost:${PORT}/api/debug`);
});