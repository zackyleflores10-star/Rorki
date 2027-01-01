const express = require('express');
const path = require('path');
const app = express();

// Serves everything inside a 'public' folder (like signup.html, home.html, images)
app.use(express.static(path.join(__dirname, 'public')));

// Sends your main page when someone visits https://onrender.com
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'home.html')); // or 'login.html' / 'index.html'
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
