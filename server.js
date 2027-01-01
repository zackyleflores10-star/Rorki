const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const session = require('express-session');

const app = express();
app.use(express.json());
app.use(express.static('public'));

app.use(session({
  secret: process.env.SESSION_SECRET || 'rorki-secret-key',
  resave: false,
  saveUninitialized: false
}));

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('DB Error:', err));

const UserSchema = new mongoose.Schema({
  username: { type: String, unique: true, required: true },
  password: { type: String, required: true },
  role: { type: String, default: 'user' },
  bio: { type: String, default: 'No bio yet' },
  rap: { type: Number, default: 0 },
  items: { type: [String], default: [] }
});

const User = mongoose.model('User', UserSchema);

app.post('/api/signup', async (req, res) => {
  try {
    const { username, password } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    const userCount = await User.countDocuments();
    const role = userCount === 0 ? 'owner' : 'user';

    const newUser = await User.create({
      username,
      password: hashedPassword,
      role
    });

    req.session.userId = newUser._id;
    res.json({ success: true, role });
  } catch (err) {
    res.status(400).json({ error: 'Username already taken or invalid.' });
  }
});

app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ username });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ error: 'Invalid username or password.' });
  }
  req.session.userId = user._id;
  res.json({ success: true });
});

app.get('/api/me', async (req, res) => {
  if (!req.session.userId) return res.status(401).json({ error: 'Not logged in' });
  const user = await User.findById(req.session.userId).select('-password');
  res.json(user);
});

app.post('/api/owner/grant', async (req, res) => {
  if (!req.session.userId) return res.status(401).json({ error: 'Unauthorized' });
  const admin = await User.findById(req.session.userId);
  if (admin.role !== 'owner') return res.status(403).json({ error: 'Owner only' });

  const { targetUsername, item, addRap } = req.body;
  const target = await User.findOne({ username: targetUsername });
  if (!target) return res.status(404).json({ error: 'User not found' });

  if (item) target.items.push(item);
  if (addRap) target.rap += Number(addRap);
  await target.save();

  res.json({ success: true });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('Server running on port ' + PORT));
