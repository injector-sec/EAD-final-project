const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');
const User = require('../models/User');

// @desc    Enroll student in a course
// @route   POST /api/enrollments
// @access  Private/Student
const enrollCourse = async (req, res, next) => {
  try {
    const { courseId } = req.body;

    if (!courseId) {
      return res.status(400).json({ success: false, message: 'Invalid input data. Course ID is required.' });
    }

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Record not found. Course does not exist.' });
    }

    if (!course.isActive) {
      return res.status(400).json({ success: false, message: 'This course is currently inactive.' });
    }

    // Check seat availability
    if (course.currentEnrollment >= course.maxEnrollment) {
      return res.status(400).json({ success: false, message: 'Course is full. No seats available.' });
    }

    // Check if already enrolled
    const existing = await Enrollment.findOne({ student: req.user.id, course: courseId });
    if (existing) {
      if (existing.status === 'active') {
        return res.status(409).json({ success: false, message: 'You are already enrolled in this course.' });
      }
      // Re-enroll if previously dropped
      existing.status = 'active';
      existing.enrolledAt = Date.now();
      await existing.save();
      await Course.findByIdAndUpdate(courseId, { $inc: { currentEnrollment: 1 } });
      await User.findByIdAndUpdate(req.user.id, { $addToSet: { enrolledCourses: courseId } });

      return res.status(200).json({ success: true, message: 'Record created successfully. Re-enrolled in course.', data: existing });
    }

    const enrollment = await Enrollment.create({ student: req.user.id, course: courseId });

    // Update course enrollment count and user's enrolled courses
    await Course.findByIdAndUpdate(courseId, { $inc: { currentEnrollment: 1 } });
    await User.findByIdAndUpdate(req.user.id, { $addToSet: { enrolledCourses: courseId } });

    const populated = await Enrollment.findById(enrollment._id).populate('course', 'title instructor');

    res.status(201).json({
      success: true,
      message: 'Record created successfully. Enrolled in course.',
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all enrollments for logged in student
// @route   GET /api/enrollments/my
// @access  Private/Student
const getMyEnrollments = async (req, res, next) => {
  try {
    const enrollments = await Enrollment.find({ student: req.user.id, status: 'active' })
      .populate('course')
      .sort({ enrolledAt: -1 });

    res.status(200).json({
      success: true,
      count: enrollments.length,
      data: enrollments,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Unenroll from a course
// @route   DELETE /api/enrollments/:courseId
// @access  Private/Student
const unenrollCourse = async (req, res, next) => {
  try {
    const enrollment = await Enrollment.findOne({ student: req.user.id, course: req.params.courseId, status: 'active' });

    if (!enrollment) {
      return res.status(404).json({ success: false, message: 'Record not found. You are not enrolled in this course.' });
    }

    enrollment.status = 'dropped';
    await enrollment.save();

    // Decrease course enrollment count and remove from user
    await Course.findByIdAndUpdate(req.params.courseId, { $inc: { currentEnrollment: -1 } });
    await User.findByIdAndUpdate(req.user.id, { $pull: { enrolledCourses: req.params.courseId } });

    res.status(200).json({
      success: true,
      message: 'Record deleted successfully. Unenrolled from course.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all enrollments (Admin)
// @route   GET /api/enrollments/admin/all
// @access  Private/Admin
const getAllEnrollments = async (req, res, next) => {
  try {
    const enrollments = await Enrollment.find({ status: 'active' })
      .populate('student', 'name email')
      .populate('course', 'title instructor')
      .sort({ enrolledAt: -1 });

    res.status(200).json({
      success: true,
      count: enrollments.length,
      data: enrollments,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all students (Admin)
// @route   GET /api/enrollments/admin/students
// @access  Private/Admin
const getAllStudents = async (req, res, next) => {
  try {
    const students = await User.find({ role: 'student' })
      .select('-password')
      .populate('enrolledCourses', 'title')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: students.length,
      data: students,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { enrollCourse, getMyEnrollments, unenrollCourse, getAllEnrollments, getAllStudents };
