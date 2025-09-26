const mongoose = require('mongoose');

const timetableSchema = new mongoose.Schema({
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
  classroom: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Classroom',
    required: [true, 'Classroom is required']
  },
  department: {
    type: String,
    required: [true, 'Department is required']
  },
  year: {
    type: Number,
    required: [true, 'Year is required'],
    min: 1,
    max: 4
  },
  section: {
    type: String,
    required: [true, 'Section is required']
  },
  dayOfWeek: {
    type: String,
    enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    required: [true, 'Day of week is required']
  },
  startTime: {
    type: String,
    required: [true, 'Start time is required'],
    match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Please provide valid time format (HH:MM)']
  },
  endTime: {
    type: String,
    required: [true, 'End time is required'],
    match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Please provide valid time format (HH:MM)']
  },
  duration: {
    type: Number,
    required: true // in minutes
  },
  type: {
    type: String,
    enum: ['lecture', 'practical', 'tutorial', 'seminar'],
    required: [true, 'Class type is required']
  },
  batch: {
    type: String,
    default: 'A' // For practical classes that might have batches
  },
  academicYear: {
    type: String,
    required: [true, 'Academic year is required']
  },
  semester: {
    type: Number,
    required: [true, 'Semester is required'],
    min: 1,
    max: 8
  },
  effectiveDate: {
    type: Date,
    required: [true, 'Effective date is required']
  },
  endDate: {
    type: Date,
    required: [true, 'End date is required']
  },
  status: {
    type: String,
    enum: ['active', 'cancelled', 'rescheduled', 'completed'],
    default: 'active'
  },
  recurring: {
    type: Boolean,
    default: true
  },
  notes: {
    type: String,
    maxlength: [200, 'Notes cannot be more than 200 characters']
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Compound indexes for performance
timetableSchema.index({ 
  department: 1, 
  year: 1, 
  section: 1, 
  dayOfWeek: 1, 
  startTime: 1 
});
timetableSchema.index({ teacher: 1, dayOfWeek: 1, startTime: 1 });
timetableSchema.index({ classroom: 1, dayOfWeek: 1, startTime: 1 });
timetableSchema.index({ subject: 1 });
timetableSchema.index({ academicYear: 1, semester: 1 });

// Virtual for time display
timetableSchema.virtual('timeSlot').get(function() {
  return `${this.startTime} - ${this.endTime}`;
});

// Pre-save middleware to calculate duration
timetableSchema.pre('save', function(next) {
  if (this.startTime && this.endTime) {
    const start = new Date(`1970-01-01T${this.startTime}:00`);
    const end = new Date(`1970-01-01T${this.endTime}:00`);
    this.duration = (end - start) / (1000 * 60); // Duration in minutes
  }
  next();
});

// Static method to check for conflicts
timetableSchema.statics.checkConflict = async function(scheduleData) {
  const { teacher, classroom, dayOfWeek, startTime, endTime, _id } = scheduleData;
  
  const query = {
    dayOfWeek,
    status: 'active',
    $or: [
      {
        startTime: { $lt: endTime },
        endTime: { $gt: startTime }
      }
    ],
    $or: [
      { teacher },
      { classroom }
    ]
  };

  if (_id) {
    query._id = { $ne: _id };
  }

  return await this.find(query);
};

// Method to get students for this timetable entry
timetableSchema.methods.getStudents = async function() {
  const User = mongoose.model('User');
  return await User.find({
    role: 'student',
    department: this.department,
    year: this.year,
    section: this.section,
    isActive: true
  });
};

// Transform output
timetableSchema.set('toJSON', { virtuals: true });
timetableSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Timetable', timetableSchema);