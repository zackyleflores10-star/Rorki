const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// 1. Parse form data & JSON
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public'))); // or '.' if HTML is in root

// 2. Connect to MongoDB Atlas
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('Connected to MongoDB Atlas'))
  .catch((err) => console.error('MongoDB error:', err));

// 3. Basic User Schema
const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true } // Note: use bcrypt in production!
});
const User = mongoose.model('User', userSchema);

// 4. Serve Login Page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// 5. Handle Login Form (POST /login)
app.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ username, password });

    if (!user) {
      return res.status(401).send('Invalid username or password. <a href="/">Try again</a>');
    }

    // Success -> redirect to your home/dashboard page
    res.redirect('/home.html');
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

// 6. Handle Sign Up Form (POST /signup)
app.post('/signup', async (req, res) => {
  try {
    const { username, password } = req.body;
    const existing = await User.findOne({ username });
    if (existing) {
      return res.status(400).send('Username already taken.');
    }
    await User.create({ username, password });
    res.redirect('/');
  } catch (err) {
    console.error(err);
    res.status(500).send('Signup error');
  }
});

app.listen(PORT, () => console.log(`Rorki running on port ${PORT}`));
