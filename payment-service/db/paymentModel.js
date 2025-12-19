const pool = require('../../config/postgres'); 

// Save payment
const createPayment = async (payment) => {
    const query = `
      INSERT INTO payments (order_id, user_id, amount, payment_mode, status, created_at)
      VALUES ($1, $2, $3, $4, $5, $6)
      ON CONFLICT (order_id)
      DO UPDATE SET
          user_id = EXCLUDED.user_id,
          amount = EXCLUDED.amount,
          payment_mode = EXCLUDED.payment_mode,
          status = EXCLUDED.status,
          created_at = EXCLUDED.created_at
      RETURNING *;
    `;
    const result = await pool.query(query, [
        payment.order_id,
        payment.user_id,
        payment.amount,
        payment.payment_mode,
        payment.status,
        payment.timestamp || new Date()
    ]);
    return result.rows[0];
};


// Fetch all payments
const getAllPayments = async () => {
    const result = await pool.query('SELECT * FROM payments');
    return result.rows;
};

// Export as object
module.exports = {
    createPayment,
    getAllPayments
};
