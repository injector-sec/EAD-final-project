const express = require('express');
const router = express.Router();
const {
  enrollCourse,
  getMyEnrollments,
  unenrollCourse,
  getAllEnrollments,
  getAllStudents,
} = require('../controllers/enrollmentController');
const { protect, authorize } = require('../middleware/auth');

// Admin routes
router.get('/admin/all', protect, authorize('admin'), getAllEnrollments);
router.get('/admin/students', protect, authorize('admin'), getAllStudents);

// Student routes
router.post('/', protect, authorize('student'), enrollCourse);
router.get('/my', protect, authorize('student'), getMyEnrollments);
router.delete('/:courseId', protect, authorize('student'), unenrollCourse);

module.exports = router;
