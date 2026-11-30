const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const PasswordResetToken = require('../models/PasswordResetToken');
const { logActivity } = require('../services/activityService');
const { createNotification } = require('../services/notificationService');

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'docvault_super_secure_jwt_secret_college_project_2026', {
    expiresIn: '7d',
  });
};

// Send Token Response via Cookie and JSON
const sendTokenResponse = (user, statusCode, res, message = 'Success') => {
  const token = generateToken(user._id);

  const cookieOptions = {
    expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
  };

  res
    .status(statusCode)
    .cookie('token', token, cookieOptions)
    .json({
      success: true,
      message,
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        mobile: user.mobile,
        profilePicture: user.profilePicture,
        role: user.role,
        createdAt: user.createdAt,
      },
    });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res, next) => {
  try {
    const { fullName, email, mobile, password, confirmPassword } = req.body;

    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Passwords do not match.',
      });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email address already exists.',
      });
    }

    // Explicitly enforce 'user' role on registration to prevent privilege escalation
    const user = await User.create({
      fullName: fullName.trim(),
      email: email.toLowerCase().trim(),
      mobile: mobile.trim(),
      password,
      role: 'user',
    });

    await logActivity({
      userId: user._id,
      action: 'USER_REGISTERED',
      description: 'Account registered successfully on DocVault.',
    });

    await createNotification({
      userId: user._id,
      title: 'Welcome to DocVault!',
      message: 'Your smart digital document vault is ready. Upload and organize your important documents safely.',
      type: 'success',
    });

    sendTokenResponse(user, 201, res, 'Registration successful! Welcome to DocVault.');
  } catch (error) {
    next(error);
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email and password.',
      });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    await logActivity({
      userId: user._id,
      action: 'USER_LOGIN',
      description: 'Logged in to DocVault.',
    });

    sendTokenResponse(user, 200, res, 'Logged in successfully.');
  } catch (error) {
    next(error);
  }
};

// @desc    Logout user & clear cookie
// @route   POST /api/auth/logout
// @access  Private
exports.logout = async (req, res, next) => {
  try {
    if (req.user) {
      await logActivity({
        userId: req.user._id,
        action: 'USER_LOGOUT',
        description: 'Logged out of DocVault session.',
      });
    }

    res.cookie('token', 'none', {
      expires: new Date(Date.now() + 5 * 1000),
      httpOnly: true,
    });

    res.status(200).json({
      success: true,
      message: 'Logged out successfully.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get currently logged in user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Forgot password
// @route   POST /api/auth/forgot-password
// @access  Public
exports.forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email: email.toLowerCase().trim() });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No user registered with this email address.',
      });
    }

    // Generate random reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(resetToken).digest('hex');
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes

    // Delete existing reset tokens for user
    await PasswordResetToken.deleteMany({ userId: user._id });

    // Save token hash
    await PasswordResetToken.create({
      userId: user._id,
      tokenHash,
      expiresAt,
    });

    await logActivity({
      userId: user._id,
      action: 'PASSWORD_RESET_REQUESTED',
      description: 'Requested a password reset link.',
    });

    // In a live production environment, this is emailed.
    // For educational/development verification, we return the resetToken directly in response.
    res.status(200).json({
      success: true,
      message: 'Password reset instructions have been generated.',
      resetToken, // returned for verification in college project demo
      resetUrl: `${process.env.CLIENT_URL || 'http://localhost:5173'}/reset-password?token=${resetToken}`,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Reset password using token
// @route   POST /api/auth/reset-password
// @access  Public
exports.resetPassword = async (req, res, next) => {
  try {
    const { token, password, confirmPassword } = req.body;

    if (!token || !password) {
      return res.status(400).json({
        success: false,
        message: 'Reset token and new password are required.',
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Passwords do not match.',
      });
    }

    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const resetRecord = await PasswordResetToken.findOne({
      tokenHash,
      expiresAt: { $gt: Date.now() },
    });

    if (!resetRecord) {
      return res.status(400).json({
        success: false,
        message: 'Password reset token is invalid or has expired.',
      });
    }

    const user = await User.findById(resetRecord.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User belonging to this reset token not found.',
      });
    }

    user.password = password;
    await user.save();

    // Clean up reset token
    await PasswordResetToken.deleteMany({ userId: user._id });

    await logActivity({
      userId: user._id,
      action: 'PASSWORD_RESET_SUCCESS',
      description: 'Password has been updated successfully.',
    });

    await createNotification({
      userId: user._id,
      title: 'Password Updated',
      message: 'Your account password was successfully reset.',
      type: 'info',
    });

    sendTokenResponse(user, 200, res, 'Password has been reset successfully. You are now logged in.');
  } catch (error) {
    next(error);
  }
};
