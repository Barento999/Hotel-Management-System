const pool = require('../config/db');

exports.getAll = async (req, res) => {
  try {
    const { status, from, to } = req.query;
    let query = `
      SELECT b.*, g.full_name as guest_name, g.phone as guest_phone, g.email as guest_email,
             r.room_number, r.room_type, r.floor
      FROM bookings b
      JOIN guests g ON b.guest_id = g.id
      JOIN rooms r ON b.room_id = r.id
      WHERE 1=1
    `;
    const params = [];
    let i = 1;

    if (status) { query += ` AND b.status = $${i++}`; params.push(status); }
    if (from) { query += ` AND b.check_in >= $${i++}`; params.push(from); }
    if (to) { query += ` AND b.check_out <= $${i++}`; params.push(to); }

    query += ' ORDER BY b.created_at DESC';
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    console.error('Bookings getAll error:', err);
    res.status(500).json({ error: 'Failed to fetch bookings' });
  }
};

exports.getById = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT b.*, g.full_name as guest_name, g.phone as guest_phone, g.email as guest_email,
             r.room_number, r.room_type, r.floor, r.price_per_night
      FROM bookings b
      JOIN guests g ON b.guest_id = g.id
      JOIN rooms r ON b.room_id = r.id
      WHERE b.id = $1
    `, [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Booking not found' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Booking getById error:', err);
    res.status(500).json({ error: 'Failed to fetch booking' });
  }
};

exports.create = async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { guest_id, room_id, check_in, check_out, notes } = req.body;

    const room = await client.query('SELECT * FROM rooms WHERE id = $1 FOR UPDATE', [room_id]);
    if (room.rows.length === 0) throw new Error('Room not found');
    if (room.rows[0].status !== 'available') throw new Error('Room is not available');

    const nights = Math.ceil((new Date(check_out) - new Date(check_in)) / (1000 * 60 * 60 * 24));
    const total_amount = nights * parseFloat(room.rows[0].price_per_night);

    const booking = await client.query(
      `INSERT INTO bookings (guest_id, room_id, check_in, check_out, total_amount, notes, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [guest_id, room_id, check_in, check_out, total_amount, notes, req.user.id]
    );

    await client.query("UPDATE rooms SET status = 'reserved' WHERE id = $1", [room_id]);
    await client.query('COMMIT');
    res.status(201).json(booking.rows[0]);
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Booking create error:', err);
    res.status(500).json({ error: 'Failed to create booking' });
  } finally {
    client.release();
  }
};

exports.checkIn = async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const booking = await client.query(
      "SELECT * FROM bookings WHERE id = $1 AND status = 'confirmed' FOR UPDATE",
      [req.params.id]
    );
    if (booking.rows.length === 0) throw new Error('No confirmed booking found');

    await client.query("UPDATE bookings SET status = 'checked_in' WHERE id = $1", [req.params.id]);
    await client.query("UPDATE rooms SET status = 'occupied' WHERE id = $1", [booking.rows[0].room_id]);
    await client.query('COMMIT');
    res.json({ message: 'Checked in successfully' });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Check-in error:', err);
    res.status(500).json({ error: 'Failed to check in' });
  } finally {
    client.release();
  }
};

exports.checkOut = async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const booking = await client.query(
      "SELECT * FROM bookings WHERE id = $1 AND status = 'checked_in' FOR UPDATE",
      [req.params.id]
    );
    if (booking.rows.length === 0) throw new Error('No checked-in booking found');

    await client.query("UPDATE bookings SET status = 'checked_out' WHERE id = $1", [req.params.id]);
    await client.query("UPDATE rooms SET status = 'available' WHERE id = $1", [booking.rows[0].room_id]);
    await client.query('COMMIT');
    res.json({ message: 'Checked out successfully' });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Check-out error:', err);
    res.status(500).json({ error: 'Failed to check out' });
  } finally {
    client.release();
  }
};

exports.cancel = async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const booking = await client.query(
      "SELECT * FROM bookings WHERE id = $1 AND status IN ('confirmed', 'reserved') FOR UPDATE",
      [req.params.id]
    );
    if (booking.rows.length === 0) throw new Error('Booking cannot be cancelled');

    await client.query("UPDATE bookings SET status = 'cancelled' WHERE id = $1", [req.params.id]);
    await client.query("UPDATE rooms SET status = 'available' WHERE id = $1", [booking.rows[0].room_id]);
    await client.query('COMMIT');
    res.json({ message: 'Booking cancelled' });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Cancel error:', err);
    res.status(500).json({ error: 'Failed to cancel booking' });
  } finally {
    client.release();
  }
};

exports.getStats = async (req, res) => {
  try {
    const total = await pool.query('SELECT COUNT(*) FROM bookings');
    const confirmed = await pool.query("SELECT COUNT(*) FROM bookings WHERE status = 'confirmed'");
    const checkedIn = await pool.query("SELECT COUNT(*) FROM bookings WHERE status = 'checked_in'");
    const checkedOut = await pool.query("SELECT COUNT(*) FROM bookings WHERE status = 'checked_out'");
    const cancelled = await pool.query("SELECT COUNT(*) FROM bookings WHERE status = 'cancelled'");
    const revenue = await pool.query("SELECT COALESCE(SUM(total_amount), 0) as total FROM bookings WHERE status != 'cancelled'");

    const todayCheckins = await pool.query(
      "SELECT COUNT(*) FROM bookings WHERE check_in = CURRENT_DATE AND status = 'confirmed'"
    );
    const todayCheckouts = await pool.query(
      "SELECT COUNT(*) FROM bookings WHERE check_out = CURRENT_DATE AND status = 'checked_in'"
    );

    const monthlyRevenue = await pool.query(`
      SELECT TO_CHAR(check_in, 'YYYY-MM') as month, SUM(total_amount) as revenue, COUNT(*) as bookings
      FROM bookings WHERE status != 'cancelled'
      GROUP BY TO_CHAR(check_in, 'YYYY-MM')
      ORDER BY month DESC LIMIT 12
    `);

    res.json({
      total: parseInt(total.rows[0].count),
      confirmed: parseInt(confirmed.rows[0].count),
      checkedIn: parseInt(checkedIn.rows[0].count),
      checkedOut: parseInt(checkedOut.rows[0].count),
      cancelled: parseInt(cancelled.rows[0].count),
      totalRevenue: parseFloat(revenue.rows[0].total),
      todayCheckins: parseInt(todayCheckins.rows[0].count),
      todayCheckouts: parseInt(todayCheckouts.rows[0].count),
      monthlyRevenue: monthlyRevenue.rows,
    });
  } catch (err) {
    console.error('Booking stats error:', err);
    res.status(500).json({ error: 'Failed to fetch booking stats' });
  }
};
