import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema(
  {
    content: {
      type: String,
      required: [true, 'Comment content is required'],
      trim: true,
      maxlength: [1000, 'Comment cannot exceed 1000 characters'],
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Comment author is required'],
    },
    blog: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Blog',
      required: [true, 'Blog reference is required'],
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for fast chronological comment retrieval per blog post
commentSchema.index({ blog: 1, createdAt: 1 });

const Comment = mongoose.model('Comment', commentSchema);

export default Comment;
