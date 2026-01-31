const express = require('express');
const cors = require('cors');
const skillsRoutes = require('./routes/skillsRoutes'); // Import the routes
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// Use the routes
app.use('/api/skills', skillsRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`DisasterAid API running on http://localhost:${PORT}`);
});