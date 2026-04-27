const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'No token' });

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;

        // Refresh the token to reset the 15-minute inactivity timer
        const newToken = jwt.sign({ id: decoded.id, role: decoded.role, name: decoded.name },
            process.env.JWT_SECRET, { expiresIn: '15m' }
        );
        res.setHeader('X-New-Token', newToken);
        next();
    } catch {
        return res.status(401).json({ message: 'Token expired or invalid' });
    }
};