const express = require('express');
const Timetable = require('../models/Timetable');
const Subject = require('../models/Subject');
const Classroom = require('../models/Classroom');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @desc    Get all timetable entries
// @route   GET /api/timetable
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const {
      department,
      year,
      section,
      teacher,
      classroom,
      dayOfWeek,
      academicYear,
      semester,
      page = 1,
      limit = 50
    } = req.query;

    // Build query based on user role
    let query = { status: 'active' };

    // Role-based filtering
    if (req.user.role === 'student') {
      query.department = req.user.department;
      query.year = req.user.year;
      query.section = req.user.section;
    } else if (req.user.role === 'teacher') {
      query.teacher = req.user._id;
    }

    // Apply additional filters
    if (department) query.department = department;
    if (year) query.year = parseInt(year);
    if (section) query.section = section;
    if (teacher) query.teacher = teacher;
    if (classroom) query.classroom = classroom;
    if (dayOfWeek) query.dayOfWeek = dayOfWeek;
    if (academicYear) query.academicYear = academicYear;
    if (semester) query.semester = parseInt(semester);

    const timetable = await Timetable.find(query)
      .populate('subject', 'name code type')
      .populate('teacher', 'name email employeeId')
      .populate('classroom', 'name building floor capacity type')
      .sort({ dayOfWeek: 1, startTime: 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Timetable.countDocuments(query);

    // Group by day of week for better frontend handling
    const groupedTimetable = timetable.reduce((acc, entry) => {
      const day = entry.dayOfWeek;
      if (!acc[day]) acc[day] = [];
      acc[day].push(entry);
      return acc;
    }, {});

    res.status(200).json({
      success: true,
      count: timetable.length,
      total,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit)
      },
      data: groupedTimetable,
      rawData: timetable
    });
  } catch (error) {
    console.error('Get timetable error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching timetable'
    });
  }
});

// @desc    Get today's timetable for user
// @route   GET /api/timetable/today
// @access  Private
router.get('/today', protect, async (req, res) => {
  try {
    const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });
    let query = {
      dayOfWeek: today,
      status: 'active'
    };

    // Role-based filtering
    if (req.user.role === 'student') {
      query.department = req.user.department;
      query.year = req.user.year;
      query.section = req.user.section;
    } else if (req.user.role === 'teacher') {
      query.teacher = req.user._id;
    }

    const todayClasses = await Timetable.find(query)
      .populate('subject', 'name code type')
      .populate('teacher', 'name email')
      .populate('classroom', 'name building floor')
      .sort({ startTime: 1 });

    // Add status to each class (upcoming, ongoing, completed)
    const now = new Date();
    const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

    const classesWithStatus = todayClasses.map(classEntry => {
      let status = 'upcoming';
      if (currentTime >= classEntry.startTime && currentTime <= classEntry.endTime) {
        status = 'ongoing';
      } else if (currentTime > classEntry.endTime) {
        status = 'completed';
      }
      
      return {
        ...classEntry.toObject(),
        status
      };
    });

    res.status(200).json({
      success: true,
      count: classesWithStatus.length,
      data: classesWithStatus
    });
  } catch (error) {
    console.error('Get today timetable error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching today\'s timetable'
    });
  }
});

// @desc    Create new timetable entry
// @route   POST /api/timetable
// @access  Private (Admin/Teacher)
router.post('/', protect, authorize('admin', 'teacher'), async (req, res) => {
  try {
    const {
      subject,
      teacher,
      classroom,
      department,
      year,
      section,
      dayOfWeek,
      startTime,
      endTime,
      type,
      batch,
      academicYear,
      semester,
      effectiveDate,
      endDate,
      notes
    } = req.body;

    // Check for conflicts
    const conflicts = await Timetable.checkConflict({
      teacher,
      classroom,
      dayOfWeek,
      startTime,
      endTime
    });

    if (conflicts.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Scheduling conflict detected',
        conflicts
      });
    }

    const timetableEntry = await Timetable.create({
      subject,
      teacher,
      classroom,
      department,
      year,
      section,
      dayOfWeek,
      startTime,
      endTime,
      type,
      batch,
      academicYear,
      semester,
      effectiveDate,
      endDate,
      notes,
      createdBy: req.user._id
    });

    const populatedEntry = await Timetable.findById(timetableEntry._id)
      .populate('subject', 'name code type')
      .populate('teacher', 'name email')
      .populate('classroom', 'name building floor')
      .populate('createdBy', 'name');

    res.status(201).json({
      success: true,
      message: 'Timetable entry created successfully',
      data: populatedEntry
    });
  } catch (error) {
    console.error('Create timetable error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating timetable entry'
    });
  }
});

// @desc    Update timetable entry
// @route   PUT /api/timetable/:id
// @access  Private (Admin/Teacher)
router.put('/:id', protect, authorize('admin', 'teacher'), async (req, res) => {
  try {
    let timetableEntry = await Timetable.findById(req.params.id);

    if (!timetableEntry) {
      return res.status(404).json({
        success: false,
        message: 'Timetable entry not found'
      });
    }

    // Check if teacher can modify this entry
    if (req.user.role === 'teacher' && timetableEntry.teacher.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to modify this timetable entry'
      });
    }

    const updateData = { ...req.body };

    // Check for conflicts if time/date/resources are being changed
    if (updateData.teacher || updateData.classroom || updateData.dayOfWeek || 
        updateData.startTime || updateData.endTime) {
      const conflicts = await Timetable.checkConflict({
        ...updateData,
        _id: req.params.id
      });

      if (conflicts.length > 0) {
        return res.status(400).json({
          success: false,
          message: 'Scheduling conflict detected',
          conflicts
        });
      }
    }

    timetableEntry = await Timetable.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate('subject', 'name code type')
     .populate('teacher', 'name email')
     .populate('classroom', 'name building floor');

    res.status(200).json({
      success: true,
      message: 'Timetable entry updated successfully',
      data: timetableEntry
    });
  } catch (error) {
    console.error('Update timetable error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating timetable entry'
    });
  }
});

// @desc    Delete timetable entry
// @route   DELETE /api/timetable/:id
// @access  Private (Admin)
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const timetableEntry = await Timetable.findById(req.params.id);

    if (!timetableEntry) {
      return res.status(404).json({
        success: false,
        message: 'Timetable entry not found'
      });
    }

    await timetableEntry.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Timetable entry deleted successfully'
    });
  } catch (error) {
    console.error('Delete timetable error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting timetable entry'
    });
  }
});

// @desc    Get timetable statistics
// @route   GET /api/timetable/stats
// @access  Private (Admin)
router.get('/stats', protect, authorize('admin'), async (req, res) => {
  try {
    const { academicYear, semester } = req.query;
    
    let matchQuery = { status: 'active' };
    if (academicYear) matchQuery.academicYear = academicYear;
    if (semester) matchQuery.semester = parseInt(semester);

    const stats = await Timetable.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: null,
          totalClasses: { $sum: 1 },
          departments: { $addToSet: '$department' },
          teachers: { $addToSet: '$teacher' },
          classrooms: { $addToSet: '$classroom' },
          subjects: { $addToSet: '$subject' }
        }
      },
      {
        $project: {
          totalClasses: 1,
          totalDepartments: { $size: '$departments' },
          totalTeachers: { $size: '$teachers' },
          totalClassrooms: { $size: '$classrooms' },
          totalSubjects: { $size: '$subjects' }
        }
      }
    ]);

    // Department-wise statistics
    const departmentStats = await Timetable.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: '$department',
          classCount: { $sum: 1 },
          teachers: { $addToSet: '$teacher' },
          subjects: { $addToSet: '$subject' }
        }
      },
      {
        $project: {
          department: '$_id',
          classCount: 1,
          teacherCount: { $size: '$teachers' },
          subjectCount: { $size: '$subjects' }
        }
      },
      { $sort: { classCount: -1 } }
    ]);

    // Day-wise distribution
    const dayWiseStats = await Timetable.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: '$dayOfWeek',
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.status(200).json({
      success: true,
      data: {
        overall: stats[0] || {
          totalClasses: 0,
          totalDepartments: 0,
          totalTeachers: 0,
          totalClassrooms: 0,
          totalSubjects: 0
        },
        departmentWise: departmentStats,
        dayWise: dayWiseStats
      }
    });
  } catch (error) {
    console.error('Get timetable stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching timetable statistics'
    });
  }
});

module.exports = router;