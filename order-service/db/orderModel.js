// order-service/db/orderModel.js

const pool = require('../../config/postgres');



const updateOrderStatus = async (orderId, status) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Update main order table using correct column name
    const res = await client.query(
      'UPDATE orders SET order_status=$1 WHERE order_id=$2 RETURNING *',
      [status, orderId]
    );

    if (res.rows.length === 0) {
      console.warn(`Order with ID ${orderId} not found`);
      await client.query('ROLLBACK');
      return null;
    }

    await client.query('COMMIT');
    console.log(`✅ Order ${orderId} updated: ${status}`);
    return res.rows[0];
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(`❌ Transaction failed for Order ${orderId}:`, err);
    throw err;
  } finally {
    client.release();
  }
};

module.exports = { updateOrderStatus };

