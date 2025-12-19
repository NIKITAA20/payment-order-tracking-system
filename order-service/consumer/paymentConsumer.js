// order-service/consumer/paymentConsumer.js

const { Kafka } = require('kafkajs');
const { updateOrderStatus } = require('../db/orderModel'); // PostgreSQL helper
const { updateRedisOrder } = require('../redis/orderRedis'); // Redis helper
const kafkaConfig = require('../../config/kafka');

// Debug to make sure config is correct
console.log('Kafka config:', kafkaConfig); // should print: { clientId: 'order-service', brokers: [ 'localhost:9092' ] }

// Initialize Kafka
const kafka = new Kafka({
  clientId: kafkaConfig.clientId,
  brokers: kafkaConfig.brokers
});

// Create consumer
const consumer = kafka.consumer({ groupId: 'order-service-group' });

const run = async () => {
  // Connect consumer
  await consumer.connect();
  console.log('Order-service consumer connected to Kafka!');

  // Subscribe to payments topic
  await consumer.subscribe({ topic: 'payments', fromBeginning: true });
  console.log('Subscribed to payments topic');

  // Listen to messages
  await consumer.run({
    eachMessage: async ({ topic, partition, message }) => {
      try {
        const paymentEvent = JSON.parse(message.value.toString());
        console.log('Received payment event:', paymentEvent);

        const { orderId, status } = paymentEvent;

        // 1️⃣ Update PostgreSQL order status
        await updateOrderStatus(orderId, status);
        console.log(`PostgreSQL updated: Order ${orderId} -> ${status}`);

        // 2️⃣ Update Redis for quick access
        await updateRedisOrder(orderId, status);
        console.log(`Redis updated: Order ${orderId} -> ${status}`);

      } catch (error) {
        console.error('Error processing payment event:', error);
      }
    },
  });
};

// Run the consumer
run().catch((err) => {
  console.error('Error running order-service consumer:', err);
});
