const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Student is required']
  },
  timetableEntry: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Timetable',
    required: [true, 'Timetable entry is required']
  },
  subject: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Subject',
    required: [true, 'Subject is required']
  },
  teacher: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Teacher is required']
  },
  date: {
    type: Date,
    required: [true, 'Date is required']
  },
  status: {
    type: String,
    enum: ['present', 'absent', 'late', 'excused'],
    required: [true, 'Attendance status is required']
  },
  timeMarked: {
    type: Date,
    default: Date.now
  },
  markedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Marked by is required']
  },
  notes: {
    type: String,
    maxlength: [200, 'Notes cannot be more than 200 characters']
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number],
      index: '2dsphere'
    }
  },
  method: {
    type: String,
    enum: ['manual', 'qr_code', 'biometric', 'geofencing'],
    default: 'manual'
  }
}, {
  timestamps: true
});

// Compound indexes for performance
attendanceSchema.index({ student: 1, date: 1 });
attendanceSchema.index({ timetableEntry: 1, date: 1 });
attendanceSchema.index({ subject: 1, date: 1 });
attendanceSchema.index({ teacher: 1, date: 1 });
attendanceSchema.index({ date: 1, status: 1 });

// Ensure unique attendance per student per class
attendanceSchema.index({ 
  student: 1, 
  timetableEntry: 1, 
  date: 1 
}, { unique: true });

// Static method to calculate attendance percentage
attendanceSchema.statics.calculateAttendancePercentage = async function(studentId, subjectId, fromDate, toDate) {
  const query = { student: studentId };
  
  if (subjectId) {
    query.subject = subjectId;
  }
  
  if (fromDate || toDate) {
    query.date = {};
    if (fromDate) query.date.$gte = new Date(fromDate);
    if (toDate) query.date.$lte = new Date(toDate);
  }

  const totalClasses = await this.countDocuments(query);
  const presentClasses = await this.countDocuments({
    ...query,
    status: { $in: ['present', 'late'] }
  });

  return totalClasses > 0 ? (presentClasses / totalClasses) * 100 : 0;
};

// Static method to get attendance summary
attendanceSchema.statics.getAttendanceSummary = async function(filters = {}) {
  const pipeline = [
    {
      $match: filters
    },
    {
      $group: {
        _id: {
          student: '$student',
          subject: '$subject'
        },
        totalClasses: { $sum: 1 },
        presentClasses: {
          $sum: {
            $cond: [
              { $in: ['$status', ['present', 'late']] },
              1,
              0
            ]
          }
        }
      }
    },
    {
      $addFields: {
        attendancePercentage: {
          $multiply: [
            { $divide: ['$presentClasses', '$totalClasses'] },
            100
          ]
        }
      }
    },
    {
      $lookup: {
        from: 'users',
        localField: '_id.student',
        foreignField: '_id',
        as: 'studentInfo'
      }
    },
    {
      $lookup: {
        from: 'subjects',
        localField: '_id.subject',
        foreignField: '_id',
        as: 'subjectInfo'
      }
    },
    {
      $unwind: '$studentInfo'
    },
    {
      $unwind: '$subjectInfo'
    }
  ];

  return await this.aggregate(pipeline);
};

// Method to check if attendance is already marked
attendanceSchema.statics.isAttendanceMarked = async function(studentId, timetableEntryId, date) {
  const attendance = await this.findOne({
    student: studentId,
    timetableEntry: timetableEntryId,
    date: {
      $gte: new Date(date.setHours(0, 0, 0, 0)),
      $lt: new Date(date.setHours(23, 59, 59, 999))
    }
  });

  return !!attendance;
};

// Virtual for attendance display
attendanceSchema.virtual('displayStatus').get(function() {
  return this.status.charAt(0).toUpperCase() + this.status.slice(1);
});

// Transform output
attendanceSchema.set('toJSON', { virtuals: true });
attendanceSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Attendance', attendanceSchema);