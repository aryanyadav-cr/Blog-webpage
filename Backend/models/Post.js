const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  subtitle: { type: String, default: '', trim: true },
  content: { type: String, required: true },
  category: { type: String, default: 'Other', trim: true },
  tags: { type: [String], default: [] },
  status: { type: String, enum: ['published', 'draft'], default: 'published' },
  coverImage: { type: String, default: '' },
  views: { type: Number, default: 0 },
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  authorName: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Post', postSchema);