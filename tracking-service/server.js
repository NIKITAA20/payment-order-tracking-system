const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const { Kafka } = require('kafkajs');
const redisClient = require('../config/redis');

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: '*' },
});

// ------------------ BASIC ROUTE ------------------
app.get('/', (req, res) => {
  res.send('Tracking service is running');
});

// ------------------ SOCKET.IO ------------------
io.on('connection', async (socket) => {
  console.log('🟢 Frontend connected:', socket.id);

  // Send current status from Redis
  const data = await redisClient.hGetAll('tracking');
  socket.emit('current_status', data);

  socket.on('disconnect', () => {
    console.log('🔴 Frontend disconnected:', socket.id);
  });
});

// ------------------ KAFKA CONSUMER ------------------
const kafka = new Kafka({
  clientId: 'tracking-service',
  brokers: ['localhost:9092'],
});

const consumer = kafka.consumer({ groupId: 'tracking-group' });

const runKafka = async () => {
  await consumer.connect();
  await consumer.subscribe({ topic: 'payments', fromBeginning: false });

  console.log('📡 Tracking-service Kafka consumer connected');

  await consumer.run({
    eachMessage: async ({ message }) => {
      const event = JSON.parse(message.value.toString());
      console.log('📥 Kafka event received:', event);

      const { orderId, status } = event;

      // Save to Redis
      await redisClient.hSet('tracking', orderId, status);

      // Emit to all connected frontends
      io.emit('order_update', { orderId, status });
      console.log('📤 Emitted order_update to frontend');
    },
  });
};

runKafka().catch(console.error);

// ------------------ START SERVER ------------------
server.listen(5002, () => {
  console.log('🚀 Tracking service running on port 5002');
});
