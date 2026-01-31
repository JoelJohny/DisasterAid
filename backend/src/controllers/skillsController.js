const db = require('../config/db');

exports.getAllSkills = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM tblskills');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.createReport = async (req, res) => {
    const { title, description, location } = req.body;
    try {
        const query = 'INSERT INTO disaster_reports (title, description, location) VALUES (?, ?, ?)';
        const [result] = await db.query(query, [title, description, location]);
        res.status(201).json({ message: "Success", id: result.insertId });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};