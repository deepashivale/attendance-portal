const express = require('express');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const { LeaveRequest, LeaveType, User } = require('../models');
const router = express.Router();

router.get('/types', auth, async(req, res) => {
    res.json(await LeaveType.findAll());
});

router.post('/types', auth, roleCheck('hr'), async(req, res) => {
    res.json(await LeaveType.create(req.body));
});

router.post('/apply', auth, roleCheck('employee', 'manager'), async(req, res) => {
    const { leave_type_id, start_date, end_date, reason } = req.body;
    const request = await LeaveRequest.create({ user_id: req.user.id, leave_type_id, start_date, end_date, reason });
    res.json(request);
});

router.get('/my', auth, async(req, res) => {
    const requests = await LeaveRequest.findAll({
        where: { user_id: req.user.id },
        include: [LeaveType],
        order: [
            ['createdAt', 'DESC']
        ],
    });
    res.json(requests);
});

router.get('/pending', auth, roleCheck('manager'), async(req, res) => {
    const team = await User.findAll({ where: { manager_id: req.user.id } });
    const ids = team.map(u => u.id);
    const requests = await LeaveRequest.findAll({
        where: { user_id: ids, status: 'pending' },
        include: [{ model: User, as: 'requester', attributes: ['name'] }, LeaveType],
    });
    res.json(requests);
});

router.put('/action/:id', auth, roleCheck('manager'), async(req, res) => {
    const { status, remark } = req.body;
    const request = await LeaveRequest.findByPk(req.params.id);
    if (!request) return res.status(404).json({ message: 'Not found' });
    if (request.user_id === req.user.id) return res.status(403).json({ message: 'Cannot action your own request' });
    if (request.status !== 'pending') return res.status(400).json({ message: 'Already actioned' });
    await request.update({ status, remark, actioned_by: req.user.id });
    res.json(request);
});

router.get('/all', auth, roleCheck('hr'), async(req, res) => {
    const requests = await LeaveRequest.findAll({
        include: [{ model: User, as: 'requester', attributes: ['name'] }, LeaveType],
        order: [
            ['createdAt', 'DESC']
        ],
    });
    res.json(requests);
});

module.exports = router;