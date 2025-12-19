const { sendOrderEvent } = require('../producer/orderProducer');
const { updateOrderStatus } = require('../db/orderModel');
const { updateRedisOrder } = require('../redis/orderRedis');

eachMessage: async ({ message }) => {
    const paymentEvent = JSON.parse(message.value.toString());
    const { orderId, status, reason } = paymentEvent;

    if (status === 'FAILED') {
        console.log(`Payment failed for order ${orderId}: ${reason}`);
        
        // Optionally update order status to PAYMENT_FAILED
        await updateOrderStatus(orderId, 'PAYMENT_FAILED');
        await updateRedisOrder(orderId, 'PAYMENT_FAILED');

        // Notify tracking-service
        await sendOrderEvent({
            orderId,
            status: 'PAYMENT_FAILED',
            reason,
            updatedAt: new Date().toISOString()
        });

        return; // ⛔ STOP further processing
    }

    // ✅ Only if payment SUCCESS
    await updateOrderStatus(orderId, 'CONFIRMED');   // start transaction
    await updateRedisOrder(orderId, 'CONFIRMED');

    await sendOrderEvent({
        orderId,
        status: 'CONFIRMED',
        updatedAt: new Date().toISOString()
    });
}
