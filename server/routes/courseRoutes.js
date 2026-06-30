// server/routes/courseRoutes.js
const express = require('express');
const router = express.Router();

// Import our controller functions and middleware
const { getCourses, getInstructorCourses, uploadCourse, deleteCourse, markCompleted, getCompleted } = require('../controllers/courseController');
const upload = require('../middleware/upload'); 
const { authMiddleware, restrictTo } = require('../middleware/auth');

// Map the routes to the functions
router.get('/', getCourses); // Anyone can view courses
router.get('/my-courses', authMiddleware, getInstructorCourses);

// Wrap multer in error handling so file filter/size errors don't crash
router.post('/upload', 
  authMiddleware, 
  restrictTo('instructor', 'admin', 'superadmin'), 
  (req, res, next) => {
    upload.single('file')(req, res, (err) => {
      if (err) {
        console.error('🔴 Multer error:', err.message);
        return res.status(400).json({ error: `File upload error: ${err.message}` });
      }
      next();
    });
  },
  uploadCourse
);

router.delete('/:id', authMiddleware, restrictTo('instructor', 'admin', 'superadmin'), deleteCourse);

// Progress routes
router.post('/:id/progress', authMiddleware, markCompleted);
router.get('/progress/completed', authMiddleware, getCompleted);

module.exports = router;