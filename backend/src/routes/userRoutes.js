import express from 'express';
import { getPublicUserProfile, updateMyProfile } from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Register /me before /:id to avoid route parameter conflicts
router.put('/me', protect, updateMyProfile);
router.get('/:id', getPublicUserProfile);

export default router;
