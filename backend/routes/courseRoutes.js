const express = require('express');
const router = express.Router();
const {
  getAllCourses,
  getCourseById,
  createCourse,
  updateCourse,
  patchCourse,
  deleteCourse,
  getAllCoursesAdmin,
} = require('../controllers/courseController');
const { protect, authorize } = require('../middleware/auth');

// Admin-only routes
router.get('/admin/all', protect, authorize('admin'), getAllCoursesAdmin);
router.post('/', protect, authorize('admin'), createCourse);
router.put('/:id', protect, authorize('admin'), updateCourse);
router.patch('/:id', protect, authorize('admin'), patchCourse);
router.delete('/:id', protect, authorize('admin'), deleteCourse);

// Shared routes (authenticated)
router.get('/', protect, getAllCourses);
router.get('/:id', protect, getCourseById);

module.exports = router;
