const express = require('express');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(__dirname));

// Temporary in-memory user list while testing
const users = [];

// 1. Serves your exact existing index.html untouched
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// 2. Sign Up Page (styled identically to your index.html)
app.get('/signup', (req, res) => {
  res.send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Sign Up for Rorki</title>
  <link href="https://googleapis.com" rel="stylesheet">
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: "Builder Sans", "Gotham SSm", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
    body { min-height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; background-color: #111214; color: #ffffff; padding: 20px; position: relative; overflow-x: hidden; }
    .bg-grid { position: fixed; inset: -100px; z-index: -2; display: grid; grid-template-columns: repeat(6, 1fr); gap: 14px; transform: rotate(-10deg) scale(1.15); opacity: 0.25; pointer-events: none; }
    .bg-tile { aspect-ratio: 1 / 1; border-radius: 12px; background: linear-gradient(135deg, #2b2d31, #1e1f22); border: 1px solid #353a45; }
    .bg-tile:nth-child(odd) { background: linear-gradient(135deg, #32363f, #232527); }
    .bg-overlay { position: fixed; inset: 0; z-index: -1; background: radial-gradient(circle at center, rgba(17,18,20,0.4) 0%, #111214 95%); pointer-events: none; }
    .login-card { width: 100%; max-width: 400px; background-color: #232527; border-radius: 8px; padding: 36px 28px 30px; box-shadow: 0 8px 28px rgba(0, 0, 0, 0.55); }
    .roblox-logo { display: flex; align-items: center; justify-content: center; gap: 2px; font-family: 'Montserrat', sans-serif; font-size: 34px; font-weight: 900; letter-spacing: 1px; color: #ffffff; margin-bottom: 8px; user-select: none; }
    .tilted-o { display: inline-flex; align-items: center; justify-content: center; width: 26px; height: 26px; background-color: #ffffff; border-radius: 4px; transform: rotate(14deg); margin: 0 3px; }
    .tilted-o::after { content: ""; width: 9px; height: 9px; background-color: #232527; border-radius: 1.5px; }
    .subtitle { text-align: center; font-size: 18px; font-weight: 700; color: #ffffff; margin-bottom: 22px; }
    .form-group { margin-bottom: 14px; }
    .input-wrapper { position: relative; display: flex; align-items: center; }
    .form-group input { width: 100%; height: 40px; background-color: #191b1d; border: 1px solid #494d50; border-radius: 8px; padding: 0 12px; color: #ffffff; font-size: 14px; outline: none; transition: border-color 0.15s; }
    .form-group input::placeholder { color: #8c9094; }
    .form-group input:focus { border-color: #ffffff; }
    .password-input { padding-right: 40px !important; }
    .toggle-eye { position: absolute; right: 10px; background: none; border: none; cursor: pointer; color: #bdbebe; display: flex; align-items: center; justify-content: center; padding: 4px; }
    .toggle-eye:hover { color: #ffffff; }
    .login-btn { width: 100%; height: 40px; margin-top: 6px; background-color: transparent; border: 1px solid #ffffff; border-radius: 8px; color: #ffffff; font-size: 15px; font-weight: 700; cursor: pointer; transition: background-color 0.15s, color 0.15s; }
    .login-btn:hover { background-color: #ffffff; color: #191b1d; }
    .signup-text { margin-top: 18px; text-align: center; font-size: 13px; color: #bdbebe; }
    .signup-text a { color: #ffffff; font-weight: 700; text-decoration: underline; }
    .footer-disclaimer { margin-top: 18px; text-align: center; font-size: 11px; color: #8c9094; max-width: 420px; line-height: 1.4; }
  </style>
</head>
<body>
  <div class="bg-grid" aria-hidden="true">
    <div class="bg-tile"></div><div class="bg-tile"></div><div class="bg-tile"></div><div class="bg-tile"></div><div class="bg-tile"></div><div class="bg-tile"></div>
    <div class="bg-tile"></div><div class="bg-tile"></div><div class="bg-tile"></div><div class="bg-tile"></div><div class="bg-tile"></div><div class="bg-tile"></div>
    <div class="bg-tile"></div><div class="bg-tile"></div><div class="bg-tile"></div><div class="bg-tile"></div><div class="bg-tile"></div><div class="bg-tile"></div>
    <div class="bg-tile"></div><div class="bg-tile"></div><div class="bg-tile"></div><div class="bg-tile"></div><div class="bg-tile"></div><div class="bg-tile"></div>
  </div>
  <div class="bg-overlay"></div>

  <div class="login-card">
    <div class="roblox-logo">
      <span>R</span><span class="tilted-o"></span><span>RKI</span>
    </div>
    <p class="subtitle">Sign Up for Rorki</p>

    <form action="/signup" method="POST">
      <div class="form-group">
        <div class="input-wrapper">
          <input type="text" name="username" placeholder="Username (3-20 characters)" minlength="3" maxlength="20" required />
        </div>
      </div>
      <div class="form-group">
        <div class="input-wrapper">
          <input type="password" id="signupPassword" name="password" class="password-input" placeholder="Password (min. 6 characters)" minlength="6" required />
          <button type="button" class="toggle-eye" id="toggleSignupPw" aria-label="Toggle password">
            <svg id="signupEyeIcon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
              <circle cx="12" cy="12" r="3"></circle>
            </svg>
          </button>
        </div>
      </div>
      <button type="submit" class="login-btn">Sign Up</button>
    </form>

    <p class="signup-text">Already have an account? <a href="/">Log In</a></p>
  </div>

  <p class="footer-disclaimer">&copy;2027 Rorki. Not affiliated with, endorsed by or connected to Roblox Corporation.</p>

  <script>
    const btn = document.getElementById('toggleSignupPw');
    const pw = document.getElementById('signupPassword');
    btn.addEventListener('click', () => {
      pw.type = pw.type === 'password' ? 'text' : 'password';
    });
  </script>
</body>
</html>`);
});

// 3. Handle Sign Up Submission
app.post('/signup', (req, res) => {
  const username = (req.body.username || '').trim();
  const password = req.body.password || '';

  if (!username || !password) {
    return res.send('<body style="background:#111214;color:#fff;font-family:sans-serif;text-align:center;padding-top:80px;"><p>Please enter both a username and password.</p><br><a href="/signup" style="color:#fff;">Go back</a></body>');
  }

  const exists = users.find(u => u.username.toLowerCase() === username.toLowerCase());
  if (exists) {
    return res.send('<body style="background:#111214;color:#fff;font-family:sans-serif;text-align:center;padding-top:80px;"><p>That username is already taken.</p><br><a href="/signup" style="color:#fff;">Try another</a></body>');
  }

  users.push({ username, password });
  res.redirect('/');
});

// 4. Handle Login Submission (works whether input name is username, email, or user)
app.post('/login', (req, res) => {
  const username = (req.body.username || req.body.user || req.body.email || '').trim();
  const password = req.body.password || req.body.pass || '';

  const found = users.find(u => u.username.toLowerCase() === username.toLowerCase() && u.password === password);
  if (!found) {
    return res.send('<body style="background:#111214;color:#fff;font-family:sans-serif;text-align:center;padding-top:80px;"><p>Incorrect username or password.</p><br><a href="/" style="color:#fff;">Try again</a> &bull; <a href="/signup" style="color:#fff;">Sign Up</a></body>');
  }

  res.redirect('/home?user=' + encodeURIComponent(found.username));
});

// 5. Forgot Password link handler
app.get('/forgot-password', (req, res) => {
  res.send('<body style="background:#111214;color:#fff;font-family:sans-serif;text-align:center;padding-top:80px;"><h2>Account Recovery</h2><p style="color:#bdbebe;margin:12px 0 20px;">Contact a Rorki staff member on Discord to reset your password.</p><a href="/" style="color:#fff;">Back to Login</a></body>');
});

// 6. Logged-in Home Page
app.get('/home', (req, res) => {
  const user = req.query.user || 'Player';
  res.send('<body style="background:#111214;color:#fff;font-family:sans-serif;text-align:center;padding-top:80px;"><h1>Welcome to Rorki, ' + user + '!</h1><p style="color:#bdbebe;margin:12px 0 24px;">You are logged in.</p><a href="/" style="color:#fff;">Log Out</a></body>');
});

app.listen(PORT, () => {
  console.log('Rorki running on port ' + PORT);
});
