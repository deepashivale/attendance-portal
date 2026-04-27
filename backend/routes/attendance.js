const express = require('express');
const { Op } = require('sequelize');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const { AttendanceRecord, User } = require('../models');
const router = express.Router();

router.get('/today', auth, roleCheck('employee', 'manager'), async(req, res) => {
    const today = new Date().toISOString().split('T')[0];
    const record = await AttendanceRecord.findOne({ where: { user_id: req.user.id, date: today } });
    res.json(record || null);
});

router.post('/checkin', auth, roleCheck('employee', 'manager'), async(req, res) => {
    const today = new Date().toISOString().split('T')[0];
    const existing = await AttendanceRecord.findOne({ where: { user_id: req.user.id, date: today } });
    if (existing) return res.status(409).json({ message: 'Already checked in today' });
    const record = await AttendanceRecord.create({ user_id: req.user.id, date: today, check_in_time: new Date() });
    res.json(record);
});

router.post('/checkout', auth, roleCheck('employee', 'manager'), async(req, res) => {
    const today = new Date().toISOString().split('T')[0];
    const record = await AttendanceRecord.findOne({ where: { user_id: req.user.id, date: today } });

    if (!record || !record.check_in_time) return res.status(400).json({ message: 'Not checked in yet' });

    if (record.check_out_time) return res.status(409).json({ message: 'Already checked out' });
    const checkOut = new Date();
    const hours = (checkOut - record.check_in_time) / 3600000;
    await record.update({ check_out_time: checkOut, total_hours: Math.round(hours * 100) / 100 });
    res.json(record);
});

router.get('/my', auth, async(req, res) => {
    const records = await AttendanceRecord.findAll({
        where: { user_id: req.user.id },
        order: [
            ['date', 'DESC']
        ]
    });
    res.json(records);
});

router.get('/team', auth, roleCheck('manager', 'hr'), async(req, res) => {
    const where = req.user.role === 'manager' ? { manager_id: req.user.id } : {};
    const team = await User.findAll({ where });
    const ids = team.map(u => u.id);
    const records = await AttendanceRecord.findAll({
        where: { user_id: ids },
        include: [{ model: User, attributes: ['name', 'username'] }],
        order: [
            ['date', 'DESC']
        ],
    });
    res.json(records);
});

module.exports = router;