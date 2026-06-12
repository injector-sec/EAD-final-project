const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const User = require('../models/User');

// @desc    Get all active courses
// @route   GET /api/courses
// @access  Private
const getAllCourses = async (req, res, next) => {
  try {
    const { category, search, page = 1, limit = 10 } = req.query;
    const filter = { isActive: true };

    if (category) filter.category = category;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { instructor: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Course.countDocuments(filter);
    const courses = await Course.find(filter)
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.status(200).json({
      success: true,
      count: courses.length,
      total,
      totalPages: Math.ceil(total / parseInt(limit)),
      currentPage: parseInt(page),
      data: courses,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single course by ID
// @route   GET /api/courses/:id
// @access  Private
const getCourseById = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id).populate('createdBy', 'name');
    if (!course) {
      return res.status(404).json({ success: false, message: 'Record not found.' });
    }
    res.status(200).json({ success: true, data: course });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new course
// @route   POST /api/courses
// @access  Private/Admin
const createCourse = async (req, res, next) => {
  try {
    const { title, description, instructor, category, duration, credits, maxEnrollment } = req.body;

    if (!title || !description || !instructor || !category || !duration || !credits || !maxEnrollment) {
      return res.status(400).json({
        success: false,
        message: 'Invalid input data. All fields are required.',
      });
    }

    const course = await Course.create({
      title,
      description,
      instructor,
      category,
      duration,
      credits,
      maxEnrollment,
      createdBy: req.user.id,
    });

    res.status(201).json({
      success: true,
      message: 'Record created successfully.',
      data: course,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a course (full update)
// @route   PUT /api/courses/:id
// @access  Private/Admin
const updateCourse = async (req, res, next) => {
  try {
    const { title, description, instructor, category, duration, credits, maxEnrollment, isActive } = req.body;

    if (!title || !description || !instructor || !category || !duration || !credits || !maxEnrollment) {
      return res.status(400).json({
        success: false,
        message: 'Invalid input data. All fields are required for full update.',
      });
    }

    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Record not found.' });
    }

    const updated = await Course.findByIdAndUpdate(
      req.params.id,
      { title, description, instructor, category, duration, credits, maxEnrollment, isActive },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Record updated successfully.',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Partially update a course
// @route   PATCH /api/courses/:id
// @access  Private/Admin
const patchCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Record not found.' });
    }

    const updated = await Course.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true, runValidators: true });

    res.status(200).json({
      success: true,
      message: 'Record updated successfully.',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a course
// @route   DELETE /api/courses/:id
// @access  Private/Admin
const deleteCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Record not found.' });
    }

    // Check if students are enrolled
    const enrollmentCount = await Enrollment.countDocuments({ course: req.params.id, status: 'active' });
    if (enrollmentCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete course. ${enrollmentCount} student(s) are currently enrolled.`,
      });
    }

    await Course.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Record deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all courses (including inactive) - Admin only
// @route   GET /api/courses/admin/all
// @access  Private/Admin
const getAllCoursesAdmin = async (req, res, next) => {
  try {
    const courses = await Course.find({}).populate('createdBy', 'name').sort({ createdAt: -1 });
    const enrollmentStats = await Enrollment.aggregate([
      { $group: { _id: '$course', count: { $sum: 1 } } },
    ]);

    const statsMap = {};
    enrollmentStats.forEach((s) => { statsMap[s._id.toString()] = s.count; });

    const coursesWithStats = courses.map((c) => ({
      ...c.toJSON(),
      enrolledCount: statsMap[c._id.toString()] || 0,
    }));

    res.status(200).json({ success: true, count: courses.length, data: coursesWithStats });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllCourses, getCourseById, createCourse, updateCourse, patchCourse, deleteCourse, getAllCoursesAdmin };
