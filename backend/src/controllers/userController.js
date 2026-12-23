import mongoose from 'mongoose';
import User from '../models/User.js';
import Blog from '../models/Blog.js';

const ALLOWED_THEMES = ['pink', 'sky', 'lavender', 'mint'];
const SAFE_PUBLIC_USER_FIELDS = 'name profileImage bio theme createdAt';
const SAFE_AUTHOR_FIELDS = 'name profileImage bio';

/**
 * GET /api/users/:id
 * Public endpoint returning a user's public profile (no email/password)
 * and their published blog posts sorted newest first.
 */
export async function getPublicUserProfile(req, res) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID.',
      });
    }

    const user = await User.findById(id).select(SAFE_PUBLIC_USER_FIELDS);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    const blogs = await Blog.find({ author: user._id, status: 'published' })
      .populate('author', SAFE_AUTHOR_FIELDS)
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        profileImage: user.profileImage,
        bio: user.bio,
        theme: user.theme,
        createdAt: user.createdAt,
      },
      blogs,
    });
  } catch (error) {
    console.error('Get public user profile error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to fetch user profile right now.',
    });
  }
}

/**
 * PUT /api/users/me
 * Protected endpoint updating only name, bio, profileImage, and theme
 * for the currently authenticated user.
 */
export async function updateMyProfile(req, res) {
  try {
    const { name, bio, profileImage, theme } = req.body;

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    if (name !== undefined) {
      if (typeof name !== 'string' || !name.trim()) {
        return res.status(400).json({
          success: false,
          message: 'Name cannot be empty.',
        });
      }
      user.name = name.trim();
    }

    if (bio !== undefined) {
      if (typeof bio !== 'string') {
        return res.status(400).json({
          success: false,
          message: 'Bio must be a string.',
        });
      }
      user.bio = bio.trim();
    }

    if (profileImage !== undefined) {
      if (typeof profileImage !== 'string') {
        return res.status(400).json({
          success: false,
          message: 'Profile image URL must be a string.',
        });
      }
      user.profileImage = profileImage.trim();
    }

    if (theme !== undefined) {
      if (typeof theme !== 'string' || !ALLOWED_THEMES.includes(theme.trim())) {
        return res.status(400).json({
          success: false,
          message: `Theme must be one of: ${ALLOWED_THEMES.join(', ')}.`,
        });
      }
      user.theme = theme.trim();
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        profileImage: user.profileImage,
        bio: user.bio,
        theme: user.theme,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const firstMessage = Object.values(error.errors)[0]?.message || 'Invalid profile data.';
      return res.status(400).json({
        success: false,
        message: firstMessage,
      });
    }

    console.error('Update profile error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to update profile right now.',
    });
  }
}
