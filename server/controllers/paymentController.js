const pool = require('../config/db');

exports.getAll = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT p.*, b.guest_id, g.full_name as guest_name, r.room_number
      FROM payments p
      JOIN bookings b ON p.booking_id = b.id
      JOIN guests g ON b.guest_id = g.id
      JOIN rooms r ON b.room_id = r.id
      ORDER BY p.paid_at DESC
    `);
    res.json(result.rows);
  } catch (err) {
    console.error('Payments getAll error:', err);
    res.status(500).json({ error: 'Failed to fetch payments' });
  }
};

exports.create = async (req, res) => {
  try {
    const { booking_id, amount, payment_method, reference } = req.body;
    const result = await pool.query(
      `INSERT INTO payments (booking_id, amount, payment_method, reference, status)
       VALUES ($1, $2, $3, $4, 'completed') RETURNING *`,
      [booking_id, amount, payment_method, reference]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Payment create error:', err);
    res.status(500).json({ error: 'Failed to record payment' });
  }
};

exports.getStats = async (req, res) => {
  try {
    const total = await pool.query("SELECT COALESCE(SUM(amount), 0) as total FROM payments WHERE status = 'completed'");
    const today = await pool.query(
      "SELECT COALESCE(SUM(amount), 0) as total FROM payments WHERE status = 'completed' AND DATE(paid_at) = CURRENT_DATE"
    );
    const byMethod = await pool.query(
      "SELECT payment_method, COUNT(*) as count, SUM(amount) as total FROM payments WHERE status = 'completed' GROUP BY payment_method"
    );
    const recent = await pool.query(`
      SELECT p.*, g.full_name as guest_name FROM payments p
      JOIN bookings b ON p.booking_id = b.id
      JOIN guests g ON b.guest_id = g.id
      ORDER BY p.paid_at DESC LIMIT 10
    `);

    res.json({
      total: parseFloat(total.rows[0].total),
      today: parseFloat(today.rows[0].total),
      byMethod: byMethod.rows,
      recent: recent.rows,
    });
  } catch (err) {
    console.error('Payment stats error:', err);
    res.status(500).json({ error: 'Failed to fetch payment stats' });
  }
};
