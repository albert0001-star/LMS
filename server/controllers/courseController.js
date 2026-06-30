// server/controllers/courseController.js
const Course = require('../models/Course');
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

// 1. Get all courses
const getCourses = async (req, res) => {
  try {
    const courses = await Course.find().sort({ createdAt: -1 });
    res.status(200).json(courses);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch courses" });
  }
};

// 2. Get courses for logged-in instructor only
const getInstructorCourses = async (req, res) => {
  try {
    const userId = req.user.id;
    console.log('📋 getInstructorCourses called. User ID from JWT:', userId, '| Type:', typeof userId);

    // Query using BOTH string and ObjectId to cover all cases
    let courses;
    if (mongoose.Types.ObjectId.isValid(userId)) {
      const objectId = new mongoose.Types.ObjectId(userId);
      courses = await Course.find({
        $or: [
          { instructorId: objectId },
          { instructorId: userId }
        ]
      }).sort({ createdAt: -1 });
    } else {
      courses = await Course.find({ instructorId: userId }).sort({ createdAt: -1 });
    }

    console.log(`📋 Found ${courses.length} courses for instructor ${userId}`);
    res.status(200).json(courses);
  } catch (error) {
    console.error('❌ getInstructorCourses error:', error);
    res.status(500).json({ error: "Failed to fetch instructor courses" });
  }
};

// 3. Upload a new course
const uploadCourse = async (req, res) => {
  try {
    const { title, program, subject, type } = req.body;

    console.log('=== UPLOAD REQUEST ===');
    console.log('Body:', { title, program, subject, type });
    console.log('File:', req.file ? { filename: req.file.filename, mimetype: req.file.mimetype, size: req.file.size } : 'NO FILE ATTACHED');
    console.log('URL field (req.body.file):', req.body.file || 'NONE');
    console.log('User ID:', req.user.id);
    console.log('=====================');

    let fileUrlToSave = '';

    // File-based types
    if (['PDF', 'Notes', 'Past Year Questions', 'LocalVideo'].includes(type)) {
      if (!req.file) {
        console.log('❌ No file received for type:', type);
        return res.status(400).json({ error: `No file received for type '${type}'. Please select and attach a file.` });
      }
      fileUrlToSave = `/uploads/courses/${req.file.filename}`;
      console.log('✅ File saved as:', fileUrlToSave);
    }
    // URL-based types  
    else if (type === 'Video' || type === 'Quiz') {
      if (req.file) {
        fileUrlToSave = `/uploads/courses/${req.file.filename}`;
      } else if (req.body.file && req.body.file.trim()) {
        fileUrlToSave = req.body.file.trim();
      } else {
        return res.status(400).json({ error: 'Please provide a URL or attach a file.' });
      }
      console.log('✅ URL/file saved as:', fileUrlToSave);
    }
    else {
      console.log('❌ Unknown type:', type);
      return res.status(400).json({ error: `Unknown resource type: '${type}'` });
    }

    // Safety check
    if (!fileUrlToSave) {
      return res.status(400).json({ error: 'File URL is empty. Upload failed.' });
    }

    // Build the course document
    const courseData = {
      title,
      program: program || 'CSIT',
      subject,
      type,
      fileUrl: fileUrlToSave,
    };

    // Only set instructorId if it's a valid ObjectId (skip for hardcoded superadmin)
    if (mongoose.Types.ObjectId.isValid(req.user.id)) {
      courseData.instructorId = new mongoose.Types.ObjectId(req.user.id);
    }

    console.log('💾 Saving course:', courseData);
    const newCourse = new Course(courseData);
    await newCourse.save();
    console.log('✅ Course saved! ID:', newCourse._id);

    res.status(201).json({ message: "Resource uploaded successfully!", course: newCourse });
  } catch (error) {
    console.error('❌ Upload FAILED:', error.message);
    if (error.errors) {
      Object.keys(error.errors).forEach(key => {
        console.error(`  Field "${key}":`, error.errors[key].message);
      });
    }
    res.status(500).json({ error: error.message || "Failed to upload resource" });
  }
};

// 4. Delete a course
const deleteCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ error: "Course not found" });

    // Delete associated file if it's a local file
    if (course.fileUrl && course.fileUrl.startsWith('/uploads/')) {
      const filePath = path.join(__dirname, '..', course.fileUrl);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    await Course.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: "Resource deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete resource" });
  }
};

const WatchHistory = require('../models/watchHistory');

// 5. Mark a course as completed
const markCompleted = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    await WatchHistory.findOneAndUpdate(
      { userId, courseId: id },
      { progress: 100, lastWatched: Date.now() },
      { upsert: true, new: true }
    );
    res.status(200).json({ message: "Marked as completed" });
  } catch (error) {
    res.status(500).json({ error: "Failed to mark progress" });
  }
};

// 6. Get completed courses
const getCompleted = async (req, res) => {
  try {
    const userId = req.user.id;
    const history = await WatchHistory.find({ userId, progress: 100 }).select('courseId');
    const completedCourseIds = history.map(h => h.courseId);
    res.status(200).json(completedCourseIds);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch progress" });
  }
};

module.exports = { getCourses, getInstructorCourses, uploadCourse, deleteCourse, markCompleted, getCompleted };