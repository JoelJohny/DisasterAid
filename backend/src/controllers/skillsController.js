const prisma = require('../config/prisma');

exports.getAllSkills = async (req, res) => {
    try {
        const skills = await prisma.skill.findMany();
        res.json(skills);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.createReport = async (req, res) => {
    const { userId, disasterId, categoryId, description, gpsLat, gpsLong } = req.body;

    if (!userId || !disasterId || !categoryId || !description || gpsLat === undefined || gpsLong === undefined) {
        return res.status(400).json({
            error: 'userId, disasterId, categoryId, description, gpsLat, and gpsLong are required'
        });
    }

    try {
        const request = await prisma.request.create({
            data: {
                UserId: userId,
                DisasterId: disasterId,
                CategoryId: categoryId,
                Description: description,
                GPS_Lat: gpsLat,
                GPS_Long: gpsLong
            }
        });
        res.status(201).json({ message: 'Success', id: request.RequestId });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};