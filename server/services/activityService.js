const Activity = require('../models/Activity');

const logActivity = async ({ userId, action, description, documentId = null, metadata = {} }) => {
  try {
    const activity = await Activity.create({
      userId,
      action,
      description,
      documentId,
      metadata,
    });
    return activity;
  } catch (error) {
    console.error('[ActivityLog Error]:', error.message);
    return null;
  }
};

module.exports = { logActivity };
