const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Health check route
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', message: 'DisasterAid API is running' });
});

// Import routes
const skillsRoutes = require('./routes/skillsRoutes');

// Use routes
app.use('/api/skills', skillsRoutes);

// Add more routes here as you create them:
// const reportsRoutes = require('./routes/reportsRoutes');
// app.use('/api/reports', reportsRoutes);
//
// const usersRoutes = require('./routes/usersRoutes');
// app.use('/api/users', usersRoutes);

// 404 handler for undefined routes
app.use('*', (req, res) => {
    res.status(404).json({ error: 'Route not found' });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong!' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`DisasterAid API running on http://localhost:${PORT}`);
});