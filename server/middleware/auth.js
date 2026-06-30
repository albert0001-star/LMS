const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
  const token = req.header('Authorization')?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: "Access denied. No token provided." });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret_123');
    req.user = decoded;
    if (!req.user.id && req.user._id) {
      req.user.id = req.user._id;
    }
    next();
  } catch (ex) {
    res.status(400).json({ error: "Invalid token." });
  }
};

const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: "Forbidden. You do not have permission." });
    }
    next();
  };
};

module.exports = { authMiddleware, restrictTo };
