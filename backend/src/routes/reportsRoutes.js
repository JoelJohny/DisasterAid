const express = require('express');
const router = express.Router();
const skillsController = require('../controllers/skillsController');

router.post('/', skillsController.createReport);

module.exports = router;
