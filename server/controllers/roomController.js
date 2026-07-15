const pool = require('../config/db');

exports.getAll = async (req, res) => {
  try {
    const { status, type, floor } = req.query;
    let query = 'SELECT * FROM rooms WHERE 1=1';
    const params = [];
    let i = 1;

    if (status) { query += ` AND status = $${i++}`; params.push(status); }
    if (type) { query += ` AND room_type = $${i++}`; params.push(type); }
    if (floor) { query += ` AND floor = $${i++}`; params.push(floor); }

    query += ' ORDER BY room_number';
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    console.error('Rooms getAll error:', err);
    res.status(500).json({ error: 'Failed to fetch rooms' });
  }
};

exports.getById = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM rooms WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Room not found' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Room getById error:', err);
    res.status(500).json({ error: 'Failed to fetch room' });
  }
};

exports.create = async (req, res) => {
  try {
    const { room_number, room_type, floor, price_per_night, amenities, capacity, status } = req.body;
    const result = await pool.query(
      `INSERT INTO rooms (room_number, room_type, floor, price_per_night, amenities, capacity, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [room_number, room_type, floor, price_per_night, amenities || [], capacity || 1, status || 'available']
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ error: 'Room number already exists' });
    console.error('Room create error:', err);
    res.status(500).json({ error: 'Failed to create room' });
  }
};

exports.update = async (req, res) => {
  try {
    const { room_number, room_type, floor, price_per_night, amenities, capacity, status } = req.body;
    const result = await pool.query(
      `UPDATE rooms SET room_number=$1, room_type=$2, floor=$3, price_per_night=$4, amenities=$5, capacity=$6, status=$7
       WHERE id=$8 RETURNING *`,
      [room_number, room_type, floor, price_per_night, amenities, capacity, status, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Room not found' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Room update error:', err);
    res.status(500).json({ error: 'Failed to update room' });
  }
};

exports.remove = async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM rooms WHERE id = $1 RETURNING id', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Room not found' });
    res.json({ message: 'Room deleted' });
  } catch (err) {
    console.error('Room delete error:', err);
    res.status(500).json({ error: 'Failed to delete room' });
  }
};

exports.getStats = async (req, res) => {
  try {
    const total = await pool.query('SELECT COUNT(*) FROM rooms');
    const available = await pool.query("SELECT COUNT(*) FROM rooms WHERE status = 'available'");
    const occupied = await pool.query("SELECT COUNT(*) FROM rooms WHERE status = 'occupied'");
    const maintenance = await pool.query("SELECT COUNT(*) FROM rooms WHERE status = 'maintenance'");
    const reserved = await pool.query("SELECT COUNT(*) FROM rooms WHERE status = 'reserved'");

    const byType = await pool.query(
      "SELECT room_type, COUNT(*) as count, AVG(price_per_night) as avg_price FROM rooms GROUP BY room_type"
    );

    res.json({
      total: parseInt(total.rows[0].count),
      available: parseInt(available.rows[0].count),
      occupied: parseInt(occupied.rows[0].count),
      maintenance: parseInt(maintenance.rows[0].count),
      reserved: parseInt(reserved.rows[0].count),
      byType: byType.rows,
    });
  } catch (err) {
    console.error('Room stats error:', err);
    res.status(500).json({ error: 'Failed to fetch room stats' });
  }
};
