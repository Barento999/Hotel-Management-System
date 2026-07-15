const pool = require('../config/db');

exports.getAll = async (req, res) => {
  try {
    const { search } = req.query;
    let query = 'SELECT * FROM guests';
    const params = [];

    if (search) {
      query += " WHERE full_name ILIKE $1 OR email ILIKE $1 OR phone ILIKE $1";
      params.push(`%${search}%`);
    }
    query += ' ORDER BY created_at DESC';
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    console.error('Guests getAll error:', err);
    res.status(500).json({ error: 'Failed to fetch guests' });
  }
};

exports.getById = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM guests WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Guest not found' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Guest getById error:', err);
    res.status(500).json({ error: 'Failed to fetch guest' });
  }
};

exports.create = async (req, res) => {
  try {
    const { full_name, email, phone, id_type, id_number, address, nationality } = req.body;
    const result = await pool.query(
      `INSERT INTO guests (full_name, email, phone, id_type, id_number, address, nationality)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [full_name, email, phone, id_type, id_number, address, nationality]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Guest create error:', err);
    res.status(500).json({ error: 'Failed to create guest' });
  }
};

exports.update = async (req, res) => {
  try {
    const { full_name, email, phone, id_type, id_number, address, nationality } = req.body;
    const result = await pool.query(
      `UPDATE guests SET full_name=$1, email=$2, phone=$3, id_type=$4, id_number=$5, address=$6, nationality=$7
       WHERE id=$8 RETURNING *`,
      [full_name, email, phone, id_type, id_number, address, nationality, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Guest not found' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Guest update error:', err);
    res.status(500).json({ error: 'Failed to update guest' });
  }
};

exports.remove = async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM guests WHERE id = $1 RETURNING id', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Guest not found' });
    res.json({ message: 'Guest deleted' });
  } catch (err) {
    console.error('Guest delete error:', err);
    res.status(500).json({ error: 'Failed to delete guest' });
  }
};
