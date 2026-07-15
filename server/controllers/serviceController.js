const pool = require('../config/db');

exports.getAll = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM services WHERE is_active = true ORDER BY category, name');
    res.json(result.rows);
  } catch (err) {
    console.error('Services getAll error:', err);
    res.status(500).json({ error: 'Failed to fetch services' });
  }
};

exports.create = async (req, res) => {
  try {
    const { name, description, price, category } = req.body;
    const result = await pool.query(
      'INSERT INTO services (name, description, price, category) VALUES ($1, $2, $3, $4) RETURNING *',
      [name, description, price, category]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Service create error:', err);
    res.status(500).json({ error: 'Failed to create service' });
  }
};

exports.orderService = async (req, res) => {
  try {
    const { booking_id, service_id, quantity } = req.body;
    const service = await pool.query('SELECT * FROM services WHERE id = $1', [service_id]);
    if (service.rows.length === 0) return res.status(404).json({ error: 'Service not found' });

    const total_price = service.rows[0].price * (quantity || 1);
    const result = await pool.query(
      'INSERT INTO service_orders (booking_id, service_id, quantity, total_price) VALUES ($1, $2, $3, $4) RETURNING *',
      [booking_id, service_id, quantity || 1, total_price]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Service order error:', err);
    res.status(500).json({ error: 'Failed to order service' });
  }
};

exports.getOrdersByBooking = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT so.*, s.name as service_name, s.category
      FROM service_orders so
      JOIN services s ON so.service_id = s.id
      WHERE so.booking_id = $1
      ORDER BY so.ordered_at DESC
    `, [req.params.bookingId]);
    res.json(result.rows);
  } catch (err) {
    console.error('Service orders error:', err);
    res.status(500).json({ error: 'Failed to fetch service orders' });
  }
};
