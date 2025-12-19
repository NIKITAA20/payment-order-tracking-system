const { Kafka } = require('kafkajs');
const { updateTrackingStatus } = require('../redis/trackingRedis');
const kafkaConfig = require('../../config/kafka');
const { io } = require('../server');

const kafka = new Kafka(kafkaConfig);
const consumer = kafka.consumer({ groupId: 'tracking-service-group' });

const run = async () => {
  await consumer.connect();
  await consumer.subscribe({ topic: 'orders', fromBeginning: true });

  await consumer.run({
    eachMessage: async ({ message }) => {
      const orderEvent = JSON.parse(message.value.toString());
      const { orderId, status } = orderEvent;

      await updateTrackingStatus(orderId, status);

      // Emit live update to frontend
      io.emit('order_update', orderEvent);
    },
  });
};

run().catch(console.error);
