const mongoose = require("mongoose");

const blogSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },

  description: {
    type: String,
    required: true
  },

  
  image: {
    type: String,
    default: null
  },

  approveStatus: {
    type: String,
    enum: ["pending", "approved", "rejected"],
    default: "pending"
  },

  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },

  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Prevent OverwriteModelError
module.exports = mongoose.models.Blog || mongoose.model("Blog", blogSchema);