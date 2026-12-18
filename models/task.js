const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    minlength: [2, 'Title must be at least 2 characters']
  },
  type: {
    type: String,
    enum: ['task', 'expense'],
    default: 'task'
  },
  amount: {
    type: Number,
    default: 0,
    min: [0, 'Amount cannot be negative']
  },
  category: {
    type: String,
    default: 'General'
  },
  status: {
    type: String,
    enum: ['pending', 'completed'],
    default: 'pending'
  }
}, { timestamps: true });

module.exports = mongoose.model('Task', taskSchema);