import mongoose from 'mongoose';
import Blog from '../models/Blog.js';
import Comment from '../models/Comment.js';

const SAFE_AUTHOR_FIELDS = 'name profileImage';
const MAX_COMMENT_LENGTH = 1000;

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

function validateCommentContent(content) {
  if (typeof content !== 'string' || !content.trim()) {
    return 'Comment content is required.';
  }
  if (content.trim().length > MAX_COMMENT_LENGTH) {
    return `Comment cannot exceed ${MAX_COMMENT_LENGTH} characters.`;
  }
  return null;
}

async function findCommentAndVerifyOwner(commentId, userId) {
  if (!isValidObjectId(commentId)) {
    return { status: 400, message: 'Invalid comment ID.' };
  }

  const comment = await Comment.findById(commentId);
  if (!comment) {
    return { status: 404, message: 'Comment not found.' };
  }

  if (comment.author.toString() !== userId.toString()) {
    return { status: 403, message: 'Not authorized to modify this comment.' };
  }

  return { comment };
}

/**
 * POST /api/blogs/:id/comments
 * Creates a new comment on a published blog post for the authenticated user.
 */
export async function createComment(req, res) {
  try {
    if (!req.user?._id) {
      return res.status(401).json({
        success: false,
        message: 'Authentication is required to post a comment.',
      });
    }

    const blogId = req.params.blogId || req.params.id;
    if (!isValidObjectId(blogId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid blog ID.',
      });
    }

    const contentError = validateCommentContent(req.body.content);
    if (contentError) {
      return res.status(400).json({
        success: false,
        message: contentError,
      });
    }

    const blog = await Blog.findById(blogId);
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found.',
      });
    }

    if (blog.status !== 'published') {
      return res.status(403).json({
        success: false,
        message: 'Comments are only allowed on published blogs.',
      });
    }

    const comment = await Comment.create({
      content: req.body.content.trim(),
      author: req.user._id,
      blog: blog._id,
    });

    await comment.populate('author', SAFE_AUTHOR_FIELDS);

    return res.status(201).json({
      success: true,
      message: 'Comment added successfully.',
      comment,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const firstMessage = Object.values(error.errors)[0]?.message || 'Invalid comment data.';
      return res.status(400).json({
        success: false,
        message: firstMessage,
      });
    }

    console.error('Create comment error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to add comment right now.',
    });
  }
}

/**
 * GET /api/blogs/:id/comments
 * Returns all comments for a published blog post, newest first.
 */
export async function getBlogComments(req, res) {
  try {
    const blogId = req.params.blogId || req.params.id;
    if (!isValidObjectId(blogId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid blog ID.',
      });
    }

    const blog = await Blog.findById(blogId).select('status');
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found.',
      });
    }

    if (blog.status !== 'published') {
      return res.status(403).json({
        success: false,
        message: 'Comments are only available for published blogs.',
      });
    }

    const comments = await Comment.find({ blog: blogId })
      .populate('author', SAFE_AUTHOR_FIELDS)
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      comments,
    });
  } catch (error) {
    console.error('Get blog comments error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to fetch comments right now.',
    });
  }
}

/**
 * PUT /api/comments/:id
 * Updates a comment's content. Only the comment's author is permitted.
 */
export async function updateComment(req, res) {
  try {
    const contentError = validateCommentContent(req.body.content);
    if (contentError) {
      return res.status(400).json({
        success: false,
        message: contentError,
      });
    }

    const result = await findCommentAndVerifyOwner(req.params.id, req.user._id);
    if (!result.comment) {
      return res.status(result.status).json({
        success: false,
        message: result.message,
      });
    }

    result.comment.content = req.body.content.trim();
    await result.comment.save();
    await result.comment.populate('author', SAFE_AUTHOR_FIELDS);

    return res.status(200).json({
      success: true,
      message: 'Comment updated successfully.',
      comment: result.comment,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const firstMessage = Object.values(error.errors)[0]?.message || 'Invalid comment data.';
      return res.status(400).json({
        success: false,
        message: firstMessage,
      });
    }

    console.error('Update comment error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to update comment right now.',
    });
  }
}

/**
 * DELETE /api/comments/:id
 * Deletes a comment. Only the comment's author is permitted.
 */
export async function deleteComment(req, res) {
  try {
    const result = await findCommentAndVerifyOwner(req.params.id, req.user._id);
    if (!result.comment) {
      return res.status(result.status).json({
        success: false,
        message: result.message,
      });
    }

    await result.comment.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Comment deleted successfully.',
    });
  } catch (error) {
    console.error('Delete comment error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to delete comment right now.',
    });
  }
}
