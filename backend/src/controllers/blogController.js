import mongoose from 'mongoose';
import Blog from '../models/Blog.js';
import Comment from '../models/Comment.js';

const SAFE_AUTHOR_FIELDS = 'name profileImage bio';
const ALLOWED_STATUSES = ['draft', 'published'];

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

function normalizeTags(tags) {
  if (!Array.isArray(tags)) {
    return undefined;
  }
  return tags
    .map((tag) => (typeof tag === 'string' ? tag.trim() : ''))
    .filter(Boolean);
}

/**
 * POST /api/blogs
 * Creates a new blog post owned by the authenticated user (defaults to draft).
 */
export async function createBlog(req, res) {
  try {
    const { title, content, coverImage, category, tags, status } = req.body;

    if (
      typeof title !== 'string' ||
      typeof content !== 'string' ||
      !title.trim() ||
      !content.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: 'Title and content are required.',
      });
    }

    const resolvedStatus =
      typeof status === 'string' && status.trim()
        ? status.trim().toLowerCase()
        : status !== undefined
          ? ''
          : 'draft';
    if (!ALLOWED_STATUSES.includes(resolvedStatus)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be either "draft" or "published".',
      });
    }

    const blog = await Blog.create({
      title: title.trim(),
      content: content.trim(),
      coverImage: typeof coverImage === 'string' ? coverImage.trim() : '',
      category: typeof category === 'string' && category.trim() ? category.trim() : 'General',
      tags: normalizeTags(tags) || [],
      status: resolvedStatus,
      author: req.user._id,
    });

    await blog.populate('author', SAFE_AUTHOR_FIELDS);

    return res.status(201).json({
      success: true,
      message: 'Blog created successfully.',
      blog,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const firstMessage = Object.values(error.errors)[0]?.message || 'Invalid blog data.';
      return res.status(400).json({
        success: false,
        message: firstMessage,
      });
    }

    console.error('Create blog error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to create blog right now.',
    });
  }
}

/**
 * GET /api/blogs
 * Returns paginated published blogs for public discovery. Never returns drafts.
 */
export async function getPublishedBlogs(req, res) {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 50);
    const skip = (page - 1) * limit;

    const filter = { status: 'published' };

    if (req.query.category && req.query.category.trim() !== 'All') {
      filter.category = req.query.category.trim();
    }

    if (req.query.search?.trim()) {
      const escaped = req.query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const searchRegex = new RegExp(escaped, 'i');
      filter.$or = [
        { title: searchRegex },
        { category: searchRegex },
        { tags: searchRegex },
      ];
    }

    const [blogs, total] = await Promise.all([
      Blog.find(filter)
        .populate('author', SAFE_AUTHOR_FIELDS)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Blog.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      blogs,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
    });
  } catch (error) {
    console.error('Get published blogs error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to fetch blogs right now.',
    });
  }
}

/**
 * GET /api/blogs/:id
 * Returns a single published blog, or a draft only if requested by its author.
 */
export async function getBlogById(req, res) {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid blog ID.',
      });
    }

    const blog = await Blog.findById(id).populate('author', SAFE_AUTHOR_FIELDS);

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found.',
      });
    }

    if (blog.status === 'draft') {
      const isAuthor =
        req.user && blog.author?._id?.toString() === req.user._id.toString();

      if (!isAuthor) {
        return res.status(403).json({
          success: false,
          message: 'Access denied. This draft is private.',
        });
      }
    }

    return res.status(200).json({
      success: true,
      blog,
    });
  } catch (error) {
    console.error('Get blog by ID error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to fetch blog right now.',
    });
  }
}

/**
 * GET /api/blogs/my
 * Returns all blogs (both published and drafts) owned by the authenticated user.
 */
export async function getMyBlogs(req, res) {
  try {
    const filter = { author: req.user._id };

    if (req.query.status) {
      const requestedStatus = req.query.status.trim().toLowerCase();
      if (!ALLOWED_STATUSES.includes(requestedStatus)) {
        return res.status(400).json({
          success: false,
          message: 'Status filter must be "draft" or "published".',
        });
      }
      filter.status = requestedStatus;
    }

    const blogs = await Blog.find(filter)
      .populate('author', SAFE_AUTHOR_FIELDS)
      .sort({ updatedAt: -1 });

    return res.status(200).json({
      success: true,
      blogs,
    });
  } catch (error) {
    console.error('Get my blogs error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to fetch your blogs right now.',
    });
  }
}

/**
 * PUT /api/blogs/:id
 * Updates a blog post. Only the original author is permitted.
 */
export async function updateBlog(req, res) {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid blog ID.',
      });
    }

    const blog = await Blog.findById(id);

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found.',
      });
    }

    if (blog.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to edit this blog.',
      });
    }

    const { title, content, coverImage, category, tags, status } = req.body;

    if (title !== undefined) {
      if (typeof title !== 'string' || !title.trim()) {
        return res.status(400).json({
          success: false,
          message: 'Title cannot be empty.',
        });
      }
      blog.title = title.trim();
    }

    if (content !== undefined) {
      if (typeof content !== 'string' || !content.trim()) {
        return res.status(400).json({
          success: false,
          message: 'Content cannot be empty.',
        });
      }
      blog.content = content.trim();
    }

    if (coverImage !== undefined) {
      if (typeof coverImage !== 'string') {
        return res.status(400).json({
          success: false,
          message: 'Cover image URL must be a string.',
        });
      }
      blog.coverImage = coverImage.trim();
    }

    if (category !== undefined) {
      if (typeof category !== 'string') {
        return res.status(400).json({
          success: false,
          message: 'Category must be a string.',
        });
      }
      blog.category = category.trim() || 'General';
    }

    const normalizedTags = normalizeTags(tags);
    if (normalizedTags !== undefined) {
      blog.tags = normalizedTags;
    }

    if (status !== undefined) {
      const resolvedStatus = typeof status === 'string' ? status.trim().toLowerCase() : '';
      if (!ALLOWED_STATUSES.includes(resolvedStatus)) {
        return res.status(400).json({
          success: false,
          message: 'Status must be either "draft" or "published".',
        });
      }
      blog.status = resolvedStatus;
    }

    await blog.save();
    await blog.populate('author', SAFE_AUTHOR_FIELDS);

    return res.status(200).json({
      success: true,
      message: 'Blog updated successfully.',
      blog,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const firstMessage = Object.values(error.errors)[0]?.message || 'Invalid blog data.';
      return res.status(400).json({
        success: false,
        message: firstMessage,
      });
    }

    console.error('Update blog error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to update blog right now.',
    });
  }
}

/**
 * DELETE /api/blogs/:id
 * Deletes a blog post and its comments. Only the original author is permitted.
 */
export async function deleteBlog(req, res) {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid blog ID.',
      });
    }

    const blog = await Blog.findById(id);

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found.',
      });
    }

    if (blog.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this blog.',
      });
    }

    await Comment.deleteMany({ blog: blog._id });
    await blog.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Blog deleted successfully.',
    });
  } catch (error) {
    console.error('Delete blog error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to delete blog right now.',
    });
  }
}
