const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const { generateToken } = require('../utils/generateToken');

const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const normalizedEmail = email ? email.toLowerCase().trim() : email;

  if (!name || !email || !password) {
    res.status(400);
    throw new Error('Please fill all required fields');
  }

  if (password.length < 6) {
    res.status(400);
    throw new Error('Password must be at least 6 characters');
  }

  const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
  if (!emailRegex.test(normalizedEmail)) {
    res.status(400);
    throw new Error('Please enter a valid email');
  }

  const userExists = await User.findOne({ email: normalizedEmail });
  if (userExists) {
    res.status(400);
    throw new Error('Email already exists');
  }

  const user = await User.create({
    name,
    email: normalizedEmail,
    password,
    role: 'teacher',
  });

  if (user) {
    res.status(201).json({
      token: generateToken(user._id, user.role),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } else {
    res.status(400);
    throw new Error('Invalid user data');
  }
});

const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const normalizedEmail = email ? email.toLowerCase().trim() : email;

  if (!email || !password) {
    res.status(400);
    throw new Error('Please provide email and password');
  }

  const user = await User.findOne({ email: normalizedEmail }).select('+password');

  if (!user) {
    res.status(401);
    throw new Error('Invalid credentials');
  }

  const isMatch = await user.matchPassword(password);

  if (!isMatch) {
    res.status(401);
    throw new Error('Invalid credentials');
  }

  res.json({
    token: generateToken(user._id, (user.role || '').toString().replace(/"/g, '').trim()),
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: (user.role || '').toString().replace(/"/g, '').trim(),
    },
  });
});

const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  res.json({
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
  });
});

module.exports = {
  registerUser,
  loginUser,
  getMe,
};


// Admin: list all users
const listUsers = asyncHandler(async (req, res) => {
  const users = await User.find().select('-password');
  res.json(users);
});

// Admin: update a user's role
const updateUserRole = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { role } = req.body;

  if (!role || !['admin', 'teacher'].includes(role)) {
    res.status(400);
    throw new Error('Invalid role');
  }

  const user = await User.findById(id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  user.role = role;
  await user.save();

  res.json({
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
  });
});

// Admin: create a user
const createUser = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;
  const normalizedEmail = email ? email.toLowerCase().trim() : email;

  if (!name || !email || !password) {
    res.status(400);
    throw new Error('Please provide name, email and password');
  }

  const userExists = await User.findOne({ email: normalizedEmail });
  if (userExists) {
    res.status(400);
    throw new Error('Email already exists');
  }

  const newUser = new User({
    name,
    email: normalizedEmail,
    password,
    role: (role && ['admin', 'teacher'].includes(role)) ? role : 'teacher',
  });

  await newUser.save();

  res.status(201).json({
    id: newUser._id,
    name: newUser.name,
    email: newUser.email,
    role: newUser.role,
  });
});

// Admin: get single user
const getUserById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const user = await User.findById(id).select('-password');
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  res.json(user);
});

// Admin: update user (name, email, role, optional password)
const updateUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { name, email, role, password } = req.body;

  const user = await User.findById(id).select('+password');
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  if (email) {
    const normalizedEmail = email.toLowerCase().trim();
    const other = await User.findOne({ email: normalizedEmail, _id: { $ne: id } });
    if (other) {
      res.status(400);
      throw new Error('Email already in use');
    }
    user.email = normalizedEmail;
  }

  if (name) user.name = name;
  if (role && ['admin', 'teacher'].includes(role)) user.role = role;
  if (password) user.password = password; // plaintext per current configuration

  await user.save();

  res.json({ id: user._id, name: user.name, email: user.email, role: user.role });
});

// Admin: delete user
const deleteUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const user = await User.findById(id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  await user.remove();
  res.json({ message: 'User deleted' });
});

module.exports = {
  registerUser,
  loginUser,
  getMe,
  listUsers,
  updateUserRole,
  createUser,
  getUserById,
  updateUser,
  deleteUser,
};
