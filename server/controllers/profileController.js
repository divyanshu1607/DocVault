const User = require('../models/User');
const Document = require('../models/Document');
const { logActivity } = require('../services/activityService');

// @desc    Get user profile details
// @route   GET /api/profile
// @access  Private
exports.getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const documentCount = await Document.countDocuments({ userId: req.user._id, isDeleted: false });

    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        mobile: user.mobile,
        profilePicture: user.profilePicture,
        role: user.role,
        createdAt: user.createdAt,
        documentCount,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update profile info (name, mobile, profilePicture)
// @route   PUT /api/profile
// @access  Private
exports.updateProfile = async (req, res, next) => {
  try {
    const { fullName, mobile, profilePicture } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    if (fullName) user.fullName = fullName.trim();
    if (mobile) user.mobile = mobile.trim();
    if (profilePicture !== undefined) user.profilePicture = profilePicture;

    // Notice: role is NEVER modifiable by the user here!
    await user.save();

    await logActivity({
      userId: user._id,
      action: 'PROFILE_UPDATED',
      description: 'Updated profile information.',
    });

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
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
  } catch (error) {
    next(error);
  }
};

// @desc    Change password
// @route   PUT /api/profile/change-password
// @access  Private
exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Please provide current and new password.' });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({ success: false, message: 'New passwords do not match.' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters long.' });
    }

    const user = await User.findById(req.user._id).select('+password');
    const isMatch = await user.matchPassword(currentPassword);

    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Current password is incorrect.' });
    }

    user.password = newPassword;
    await user.save();

    await logActivity({
      userId: user._id,
      action: 'PASSWORD_CHANGED',
      description: 'Account password changed successfully.',
    });

    res.status(200).json({
      success: true,
      message: 'Password changed successfully.',
    });
  } catch (error) {
    next(error);
  }
};
