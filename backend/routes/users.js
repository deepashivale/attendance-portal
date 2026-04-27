const express = require('express');
const bcrypt = require('bcryptjs');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const { User } = require('../models');
const router = express.Router();

router.get('/', auth, roleCheck('hr'), async(req, res) => {
    res.json(await User.findAll({ attributes: { exclude: ['password'] } }));
});

router.post('/', auth, roleCheck('hr'), async(req, res) => {
    const { name, username, password, role, manager_id } = req.body;
    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ name, username, password: hashed, role, manager_id });
    res.json({ id: user.id, name: user.name, username: user.username, role: user.role });
});

router.put('/:id', auth, roleCheck('hr'), async(req, res) => {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ message: 'Not found' });
    const updated = await user.update(req.body);
    res.json(updated);
});

module.exports = router;