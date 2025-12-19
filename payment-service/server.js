const express = require('express');
const savePayment = require('./db/paymentModel'); 
const { updatePaymentStatus } = require('./redis/paymentRedis'); 
const { sendPaymentEvent } = require('./producer/paymentProducer');

const app = express();
app.use(express.json());

// ------------------- POST /payments -------------------
app.post('/payments', async (req, res) => {
    const payment = req.body;

    try {
        // Save payment in PostgreSQL
        const savedPayment = await savePayment.createPayment(payment);

        // Update Redis cache
        await updatePaymentStatus(savedPayment.order_id, savedPayment.status);

        // Emit Kafka event
        await sendPaymentEvent({
            orderId: savedPayment.order_id,
            status: savedPayment.status,
            amount: savedPayment.amount
        });

        res.status(201).json({ message: 'Payment processed successfully', payment: savedPayment });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Payment processing failed' });
    }
});

// ------------------- GET /payments for testing -------------------
app.get('/payments', async (req, res) => {
    try {
        const payments = await savePayment.getAllPayments();
        res.json(payments);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch payments' });
    }
});

// ------------------- Start server -------------------
const PORT = 4000;
app.listen(PORT, () => console.log(`Payment service running on port ${PORT}`));
