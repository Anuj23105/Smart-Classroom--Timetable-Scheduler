const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Notification title is required'],
    trim: true,
    maxlength: [100, 'Title cannot be more than 100 characters']
  },
  message: {
    type: String,
    required: [true, 'Notification message is required'],
    trim: true,
    maxlength: [500, 'Message cannot be more than 500 characters']
  },
  type: {
    type: String,
    enum: ['announcement', 'reminder', 'alert', 'timetable_change', 'attendance', 'assignment', 'exam', 'maintenance'],
    required: [true, 'Notification type is required']
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Sender is required']
  },
  recipients: {
    users: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }],
    roles: [{
      type: String,
      enum: ['student', 'teacher', 'admin']
    }],
    departments: [String],
    years: [Number],
    sections: [String]
  },
  targetAudience: {
    type: String,
    enum: ['all', 'role_specific', 'department_specific', 'class_specific', 'individual'],
    required: [true, 'Target audience is required']
  },
  scheduledAt: {
    type: Date,
    default: Date.now
  },
  expiresAt: {
    type: Date
  },
  status: {
    type: String,
    enum: ['draft', 'scheduled', 'sent', 'expired'],
    default: 'draft'
  },
  readBy: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    readAt: {
      type: Date,
      default: Date.now
    }
  }],
  attachments: [{
    filename: String,
    originalName: String,
    mimeType: String,
    size: Number,
    url: String
  }],
  metadata: {
    relatedTimetableEntry: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Timetable'
    },
    relatedSubject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject'
    },
    relatedClassroom: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Classroom'
    },
    changesDetails: mongoose.Schema.Types.Mixed
  },
  deliveryChannels: {
    inApp: {
      type: Boolean,
      default: true
    },
    email: {
      type: Boolean,
      default: false
    },
    sms: {
      type: Boolean,
      default: false
    },
    push: {
      type: Boolean,
      default: true
    }
  },
  analytics: {
    sentCount: {
      type: Number,
      default: 0
    },
    deliveredCount: {
      type: Number,
      default: 0
    },
    readCount: {
      type: Number,
      default: 0
    },
    clickCount: {
      type: Number,
      default: 0
    }
  }
}, {
  timestamps: true
});

// Indexes for performance
notificationSchema.index({ 'recipients.users': 1 });
notificationSchema.index({ 'recipients.roles': 1 });
notificationSchema.index({ 'recipients.departments': 1 });
notificationSchema.index({ scheduledAt: 1 });
notificationSchema.index({ expiresAt: 1 });
notificationSchema.index({ status: 1 });
notificationSchema.index({ type: 1 });
notificationSchema.index({ priority: 1 });
notificationSchema.index({ createdAt: -1 });

// TTL index for expired notifications (auto-delete after 30 days of expiry)
notificationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 2592000 });

// Virtual for read status
notificationSchema.virtual('isRead').get(function() {
  return this.readBy && this.readBy.length > 0;
});

// Virtual for read count
notificationSchema.virtual('readCount').get(function() {
  return this.readBy ? this.readBy.length : 0;
});

// Method to mark as read by user
notificationSchema.methods.markAsRead = async function(userId) {
  const alreadyRead = this.readBy.some(read => read.user.toString() === userId.toString());
  
  if (!alreadyRead) {
    this.readBy.push({ user: userId, readAt: new Date() });
    this.analytics.readCount = this.readBy.length;
    await this.save();
  }
  
  return this;
};

// Static method to get notifications for user
notificationSchema.statics.getForUser = async function(userId, options = {}) {
  const user = await mongoose.model('User').findById(userId);
  if (!user) return [];

  const { page = 1, limit = 20, unreadOnly = false } = options;
  
  const query = {
    status: 'sent',
    $or: [
      { 'recipients.users': userId },
      { 'recipients.roles': user.role },
      { 'recipients.departments': user.department },
      { 
        'recipients.years': user.year,
        'recipients.sections': user.section
      },
      { targetAudience: 'all' }
    ],
    $or: [
      { expiresAt: { $exists: false } },
      { expiresAt: { $gt: new Date() } }
    ]
  };

  if (unreadOnly) {
    query['readBy.user'] = { $ne: userId };
  }

  const notifications = await this.find(query)
    .populate('sender', 'name email role')
    .sort({ scheduledAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit)
    .exec();

  return notifications;
};

// Static method to send notification
notificationSchema.statics.sendNotification = async function(notificationData) {
  const notification = new this(notificationData);
  notification.status = 'sent';
  notification.scheduledAt = new Date();
  
  await notification.save();
  
  // Here you would integrate with actual notification services
  // For now, we'll just update analytics
  notification.analytics.sentCount = 1;
  notification.analytics.deliveredCount = 1;
  
  await notification.save();
  
  return notification;
};

// Static method to create timetable change notification
notificationSchema.statics.createTimetableChangeNotification = async function(changeData) {
  const { oldEntry, newEntry, changeType, changedBy } = changeData;
  
  let title, message;
  
  switch (changeType) {
    case 'cancelled':
      title = 'Class Cancelled';
      message = `Your ${oldEntry.subject.name} class scheduled for ${oldEntry.dayOfWeek} at ${oldEntry.startTime} has been cancelled.`;
      break;
    case 'rescheduled':
      title = 'Class Rescheduled';
      message = `Your ${oldEntry.subject.name} class has been moved from ${oldEntry.dayOfWeek} ${oldEntry.startTime} to ${newEntry.dayOfWeek} ${newEntry.startTime}.`;
      break;
    case 'room_changed':
      title = 'Room Changed';
      message = `The venue for your ${oldEntry.subject.name} class on ${oldEntry.dayOfWeek} at ${oldEntry.startTime} has been changed to ${newEntry.classroom.name}.`;
      break;
    default:
      title = 'Timetable Update';
      message = `There has been a change to your ${oldEntry.subject.name} class schedule.`;
  }
  
  const notification = new this({
    title,
    message,
    type: 'timetable_change',
    priority: 'high',
    sender: changedBy,
    targetAudience: 'class_specific',
    recipients: {
      departments: [oldEntry.department],
      years: [oldEntry.year],
      sections: [oldEntry.section]
    },
    metadata: {
      relatedTimetableEntry: oldEntry._id,
      relatedSubject: oldEntry.subject._id,
      relatedClassroom: oldEntry.classroom._id,
      changesDetails: {
        changeType,
        oldData: oldEntry,
        newData: newEntry
      }
    }
  });
  
  await this.sendNotification(notification);
  return notification;
};

// Transform output
notificationSchema.set('toJSON', { virtuals: true });
notificationSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Notification', notificationSchema);