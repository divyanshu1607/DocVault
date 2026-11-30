const Notification = require('../models/Notification');

const createNotification = async ({ userId, title, message, type = 'info', link = '' }) => {
  try {
    const notification = await Notification.create({
      userId,
      title,
      message,
      type,
      link,
    });
    return notification;
  } catch (error) {
    console.error('[Notification Error]:', error.message);
    return null;
  }
};

module.exports = { createNotification };
