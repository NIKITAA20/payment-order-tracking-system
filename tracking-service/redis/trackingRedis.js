const redisClient = require('../../config/redis');

const updateTrackingStatus = async (orderId, status) => {
  try {
    await redisClient.hSet('tracking', orderId, status);
    console.log(`Tracking updated in Redis: ${orderId} -> ${status}`);
  } catch (err) {
    console.error('Redis update error:', err);
  }
};

module.exports = { updateTrackingStatus };
