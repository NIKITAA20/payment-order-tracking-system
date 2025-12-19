const redisClient = require('../../config/redis');

const updateRedisOrder = async (orderId, status) => {
  try {
    await redisClient.hSet('orders', orderId, status);
    console.log(`Order ${orderId} status updated in Redis: ${status}`);
  } catch (err) {
    console.error('Redis update error:', err);
  }
};

module.exports = { updateRedisOrder };
