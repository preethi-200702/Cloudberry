import express from 'express';
import {
  createBlog,
  getPublishedBlogs,
  getBlogById,
  getMyBlogs,
  updateBlog,
  deleteBlog,
} from '../controllers/blogController.js';
import { protect, optionalAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public & personal feed routes (keep /my before /:id to avoid route conflicts)
router.get('/', getPublishedBlogs);
router.get('/my', protect, getMyBlogs);
router.get('/:id', optionalAuth, getBlogById);

// Protected blog mutation routes
router.post('/', protect, createBlog);
router.put('/:id', protect, updateBlog);
router.delete('/:id', protect, deleteBlog);

export default router;
