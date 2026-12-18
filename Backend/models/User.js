const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
   fullname: { type: String, required: true, trim: true },
   email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },

   username: { type: String, default: '', trim: true },
   bio: { type: String, default: '', maxlength: 200 },
   topic: { type: String, default: '' },
   website: { type: String, default: '', trim: true },
   twitter: { type: String, default: '', trim: true },

   avatar: { type: String, default: '' },

   notif_comments: { type: Boolean, default: true },
   notif_follows: { type: Boolean, default: true },
   notif_digest: { type: Boolean, default: false },
}, 
{ timestamps: true });

const User = mongoose.model('User', userSchema);

module.exports = User;