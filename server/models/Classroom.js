const mongoose = require('mongoose');

const classroomSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Classroom name is required'],
    unique: true,
    trim: true,
    maxlength: [50, 'Classroom name cannot be more than 50 characters']
  },
  building: {
    type: String,
    required: [true, 'Building name is required'],
    trim: true,
    maxlength: [50, 'Building name cannot be more than 50 characters']
  },
  floor: {
    type: Number,
    required: [true, 'Floor number is required'],
    min: 0,
    max: 10
  },
  capacity: {
    type: Number,
    required: [true, 'Classroom capacity is required'],
    min: 1,
    max: 500
  },
  type: {
    type: String,
    enum: ['lecture', 'lab', 'seminar', 'auditorium', 'tutorial'],
    required: [true, 'Classroom type is required']
  },
  resources: [{
    name: {
      type: String,
      required: true
    },
    quantity: {
      type: Number,
      default: 1
    },
    isWorking: {
      type: Boolean,
      default: true
    }
  }],
  location: {
    coordinates: {
      type: [Number],
      index: '2dsphere'
    },
    description: String
  },
  isActive: {
    type: Boolean,
    default: true
  },
  maintenance: {
    lastDate: Date,
    nextDate: Date,
    notes: String
  },
  accessibility: {
    wheelchairAccessible: {
      type: Boolean,
      default: false
    },
    visualAidSupport: {
      type: Boolean,
      default: false
    },
    hearingAidSupport: {
      type: Boolean,
      default: false
    }
  }
}, {
  timestamps: true
});

// Index for performance
classroomSchema.index({ name: 1 });
classroomSchema.index({ building: 1, floor: 1 });
classroomSchema.index({ type: 1 });
classroomSchema.index({ capacity: 1 });

// Virtual for full location
classroomSchema.virtual('fullLocation').get(function() {
  return `${this.building}, Floor ${this.floor}, Room ${this.name}`;
});

// Method to check availability
classroomSchema.methods.isAvailable = function(startTime, endTime, date) {
  // This would check against the timetable for conflicts
  // Implementation would involve querying the Timetable model
  return true; // Placeholder
};

// Transform output
classroomSchema.set('toJSON', { virtuals: true });
classroomSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Classroom', classroomSchema);