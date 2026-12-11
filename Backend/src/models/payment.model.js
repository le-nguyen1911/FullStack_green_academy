const { randomUUID } = require("crypto");

const create = async (
  db,
  { order_id, payment_method = "COD", payment_status = "UNPAID" },
) => {
  const id = randomUUID();
  await db.execute(
    `INSERT INTO payments (id, order_id, payment_method, payment_status, paid_at)
     VALUES (?, ?, ?, ?, NULL)`,
    [id, order_id, payment_method, payment_status],
  );
  return id;
};

const findByOrderId = async (db, orderId) => {
  const [rows] = await db.execute(
    `SELECT id, order_id, payment_method, payment_status, paid_at
     FROM payments
     WHERE order_id = ?
     LIMIT 1`,
    [orderId],
  );
  return rows[0] || null;
};

const markPaid = async (db, orderId) => {
  const [result] = await db.execute(
    `UPDATE payments
     SET payment_status = 'PAID', paid_at = NOW()
     WHERE order_id = ? AND payment_status <> 'PAID'`,
    [orderId],
  );
  return result.affectedRows > 0;
};

const markFailed = async (db, orderId) => {
  const [result] = await db.execute(
    `UPDATE payments
     SET payment_status = 'FAILED'
     WHERE order_id = ? AND payment_status = 'UNPAID'`,
    [orderId],
  );
  return result.affectedRows > 0;
};

module.exports = {
  create,
  findByOrderId,
  markPaid,
  markFailed,
};
