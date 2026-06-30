// server/controllers/authController.js
const User = require('../models/User');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

// 1. Register a new user
const register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ error: "User already exists" });

    // Hash the password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create the user (no hardcoded roles here anymore)
    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      role: role || 'student'
    });

    await newUser.save();
    res.status(201).json({ message: "User created successfully!" });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error during registration" });
  }
};

// 2. Login a user
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Hardcoded Super Admin Login Intercept
    if (email === 'superadmin@gmail.com' && password === 'superadmin@') {
      const token = jwt.sign(
        { id: 'superadmin_id_999', role: 'superadmin' }, 
        process.env.JWT_SECRET || 'fallback_secret_123', 
        { expiresIn: '1d' }
      );
      return res.status(200).json({
        message: "Login successful",
        token: token,
        user: { id: 'superadmin_id_999', name: 'Super Admin', role: 'superadmin', email: 'superadmin@gmail.com' }
      });
    }

    // Find the user
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ error: "User not found" });

    // Check the password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ error: "Invalid credentials" });

    // Create the JWT token (The "Key Card")
    const token = jwt.sign(
      { id: user._id, role: user.role }, 
      process.env.JWT_SECRET || 'fallback_secret_123', // Pulls from your .env file
      { expiresIn: '1d' } // Token expires in 1 day
    );

    res.status(200).json({
      message: "Login successful",
      token: token,
      user: { id: user._id, name: user.name, role: user.role, email: user.email }
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error during login" });
  }
};

// 3. Get all users (Admin/SuperAdmin only)
const getAllUsers = async (req, res) => {
  try {
    // Find all users except superadmin
    const users = await User.find({ role: { $ne: 'superadmin' } }).select('-password');
    res.status(200).json(users);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch users" });
  }
};

// 4. Delete user (SuperAdmin only)
const deleteUser = async (req, res) => {
  try {
    const userToDelete = await User.findById(req.params.id);
    if (!userToDelete) return res.status(404).json({ error: "User not found" });
    if (userToDelete.role === 'superadmin') {
      return res.status(403).json({ error: "Cannot delete superadmin" });
    }
    await User.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: "User deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to delete user" });
  }
};

module.exports = {
  register,
  login,
  getAllUsers,
  deleteUser
};
