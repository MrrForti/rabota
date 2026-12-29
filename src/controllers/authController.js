const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../models');

function issueToken(user) {
  return jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

function safeUser(user) {
  const data = user.toJSON();
  delete data.passwordHash;
  return data;
}

exports.register = async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({
      message: 'Укажите имя, email и пароль'
    });
  }

  if (password.length < 8) {
    return res.status(400).json({
      message: 'Пароль должен содержать минимум 8 символов'
    });
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const user = await User.create({
    name,
    email: email.toLowerCase(),
    passwordHash
  });

  res.status(201).json({
    user: safeUser(user),
    token: issueToken(user)
  });
};

exports.login = async (req, res) => {
  const { email, password } = req.body;

  const user = await User.scope('withPassword').findOne({
    where: {
      email: String(email || '').toLowerCase()
    }
  });

  if (!user || !(await bcrypt.compare(password || '', user.passwordHash))) {
    return res.status(401).json({
      message: 'Неверный email или пароль'
    });
  }

  const publicUser = await User.findByPk(user.id);

  res.json({
    user: safeUser(publicUser),
    token: issueToken(user)
  });
};

exports.me = async (req, res) => {
  res.json({
    user: safeUser(req.user)
  });
};

exports.updateMe = async (req, res) => {
  const { name, bio } = req.body;

  await req.user.update({
    ...(name !== undefined ? { name } : {}),
    ...(bio !== undefined ? { bio } : {})
  });

  res.json({
    user: safeUser(req.user)
  });
};
