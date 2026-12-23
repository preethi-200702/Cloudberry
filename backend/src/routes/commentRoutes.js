import express from 'express';
import {
  createComment,
  getBlogComments,
  updateComment,
  deleteComment,
} from '../controllers/commentController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Blog-scoped comment routes (keep /blog/:blogId before /:id for clarity)
router.get('/blog/:blogId', getBlogComments);
router.post('/blog/:blogId', protect, createComment);

// Single-comment mutation routes (owner-only enforced in controller)
router.put('/:id', protect, updateComment);
router.delete('/:id', protect, deleteComment);

export default router;
