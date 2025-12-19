const { Kafka } = require('kafkajs');
const kafkaConfig = require('../../config/kafka');

const kafka = new Kafka({
  clientId: kafkaConfig.clientId,
  brokers: kafkaConfig.brokers
});

const producer = kafka.producer();

const sendPaymentEvent = async (payment) => {
  await producer.connect();
  console.log('Producer connected to Kafka!');

  await producer.send({
    topic: 'payments',
    messages: [
      {
        value: JSON.stringify(payment)
      }
    ]
  });

  console.log('Payment event sent:', payment);

  await producer.disconnect();
};

module.exports = { sendPaymentEvent };
