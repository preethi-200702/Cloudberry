import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import User from '../models/User.js';

/**
 * Extracts and verifies a Bearer JWT from the Authorization header.
 * Returns { user } on success, or { status, message } on failure.
 */
async function resolveUserFromHeader(authHeader) {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { status: 401, message: 'Not authorized. Authentication token is missing.' };
  }

  const token = authHeader.split(' ')[1]?.trim();
  if (!token) {
    return { status: 401, message: 'Not authorized. Authentication token is missing.' };
  }

  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    console.error('JWT_SECRET is not defined in environment variables.');
    return { status: 500, message: 'Server authentication configuration error.' };
  }

  let decoded;
  try {
    decoded = jwt.verify(token, jwtSecret);
  } catch {
    return { status: 401, message: 'Not authorized. Invalid or expired token.' };
  }

  const userId = decoded.userId || decoded.id;
  if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
    return { status: 401, message: 'Not authorized. Invalid token payload.' };
  }

  const user = await User.findById(userId).select('-password');
  if (!user) {
    return { status: 401, message: 'Not authorized. User no longer exists.' };
  }

  return { user };
}

/**
 * Middleware to protect private routes using JWT Bearer authentication.
 * Verifies the token, loads the user from MongoDB, and attaches req.user.
 */
export async function protect(req, res, next) {
  try {
    const result = await resolveUserFromHeader(req.headers.authorization);

    if (!result.user) {
      return res.status(result.status).json({
        success: false,
        message: result.message,
      });
    }

    req.user = result.user;
    return next();
  } catch (error) {
    console.error('Auth middleware error:', error.message);
    return res.status(401).json({
      success: false,
      message: 'Not authorized.',
    });
  }
}

/**
 * Optional authentication middleware for public routes that also support
 * owner-only visibility (e.g., viewing your own private draft).
 * Attaches req.user if a valid Bearer token is provided; otherwise continues.
 */
export async function optionalAuth(req, res, next) {
  try {
    const result = await resolveUserFromHeader(req.headers.authorization);
    if (result.user) {
      req.user = result.user;
    }
  } catch (error) {
    console.error('Optional auth middleware error:', error.message);
  }

  return next();
}

export default protect;
