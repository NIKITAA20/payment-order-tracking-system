const redisClient = require('../../config/redis'); 

const updatePaymentStatus = async (orderId, status) => {
    await redisClient.hSet(`payment:${orderId}`, 'status', status); // ✅ v4 syntax
};

module.exports = { updatePaymentStatus };
