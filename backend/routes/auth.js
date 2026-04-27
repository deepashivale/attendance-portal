const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../models');
const router = express.Router();

router.post('/login', async(req, res) => {
    const { username, password } = req.body;
    try {
        const user = await User.findOne({ where: { username, is_active: true } });
        if (!user) return res.status(401).json({ message: 'Invalid credentials' });

        const valid = await bcrypt.compare(password, user.password);
        if (!valid) return res.status(401).json({ message: 'Invalid credentials' });

        const token = jwt.sign({ id: user.id, role: user.role, name: user.name },
            process.env.JWT_SECRET, { expiresIn: '15m' }
        );
        res.json({ token, role: user.role, name: user.name });
    } catch {
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;