const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Parse JSON and URL-encoded form data
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files (CSS, JS, HTML) from the /public folder
app.use(express.static(path.join(__dirname, 'public')));

// Root route (prevents "Cannot GET /" Error page)
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Signup route
app.post('/signup', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required.' });
    }
    // TODO: Insert user into your database here
    res.status(201).json({ success: true, redirect: '/home.html' });
  } catch (err) {
    console.error('Signup error:', err);
    res.status(500).json({ error: 'Server error during signup.' });
  }
});

// Login route
app.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required.' });
    }
    // TODO: Verify user credentials in your database here
    res.status(200).json({ success: true, redirect: '/home.html' });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Server error during login.' });
  }
});

// Discord OAuth2 redirect
app.get('/auth/discord', (req, res) => {
  const clientId = process.env.DISCORD_CLIENT_ID;
  const redirectUri = encodeURIComponent(
    process.env.DISCORD_REDIRECT_URI || 'https://onrender.com'
  );
  if (!clientId) {
    return res.status(500).send('Missing DISCORD_CLIENT_ID in Render Environment variables.');
  }
  const url = `https://discord.com{clientId}&redirect_uri=${redirectUri}&response_type=code&scope=identify`;
  res.redirect(url);
});

// Discord OAuth2 callback
app.get('/auth/discord/callback', async (req, res) => {
  const { code } = req.query;
  if (!code) return res.redirect('/?error=no_code');

  try {
    const tokenRes = await fetch('https://discord.com', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: process.env.DISCORD_CLIENT_ID,
        client_secret: process.env.DISCORD_CLIENT_SECRET,
        grant_type: 'authorization_code',
        code,
        redirect_uri:
          process.env.DISCORD_REDIRECT_URI || 'https://onrender.com',
      }),
    });

    const tokenData = await tokenRes.json();
    if (!tokenData.access_token) {
      console.error('Discord token error:', tokenData);
      return res.redirect('/?error=discord_auth_failed');
    }

    const userRes = await fetch('https://discord.com', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    const discordUser = await userRes.json();

    // Redirect to home with username query (or set a session/cookie)
    res.redirect(`/home.html?user=${encodeURIComponent(discordUser.username)}`);
  } catch (err) {
    console.error('OAuth callback error:', err);
    res.redirect('/?error=server_error');
  }
});

// Catch-all 404 handler
app.use((req, res) => {
  res.status(404).send('Page not found');
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Rorki server running on port ${PORT}`);
});
