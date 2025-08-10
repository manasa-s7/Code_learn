//-----------------------------------------------------------
//  CodeLearner – Express API with JSON File DB + Testing
//-----------------------------------------------------------
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const USERS_FILE = path.join(__dirname, 'data', 'users.json');

//-----------------------------------------------------------
//  Helper functions
//-----------------------------------------------------------
function readUsers() {
  if (!fs.existsSync(USERS_FILE)) return {};
  return JSON.parse(fs.readFileSync(USERS_FILE, 'utf-8'));
}

function writeUsers(data) {
  fs.writeFileSync(USERS_FILE, JSON.stringify(data, null, 2));
}

function userExists(users, username) {
  return Object.prototype.hasOwnProperty.call(users, username);
}

//-----------------------------------------------------------
//  Middleware
//-----------------------------------------------------------
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'frontend')));

//-----------------------------------------------------------
//  Routes
//-----------------------------------------------------------

// --- Sign‑up ---------------------------------------------
app.post('/signup', (req, res) => {
  const { username } = req.body;
  if (!username) {
    return res.status(400).json({ success: false, message: 'Username required' });
  }

  const users = readUsers();
  if (userExists(users, username)) {
    return res.status(409).json({ success: false, message: 'User exists' });
  }

  users[username] = { progress: {} };
  writeUsers(users);

  res.json({ success: true, username });
});

// --- Log‑in ----------------------------------------------
app.post('/login', (req, res) => {
  const { username } = req.body;
  const users = readUsers();

  if (!userExists(users, username)) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  res.json({
    success: true,
    user: username,
    progress: users[username].progress || {}
  });
});

// --- Save quiz progress ----------------------------------
app.post('/progress', (req, res) => {
  const { username, language, lesson, score } = req.body;

  if (!username || !language || lesson == null || score == null) {
    return res.status(400).json({ success: false, message: 'Missing data' });
  }

  const users = readUsers();

  if (!userExists(users, username)) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  if (!users[username].progress) {
    users[username].progress = {};
  }

  if (!users[username].progress[language]) {
    users[username].progress[language] = [];
  }

  const exists = users[username].progress[language].find(p => p.lesson === lesson);

  if (!exists) {
    users[username].progress[language].push({ lesson, score });
    writeUsers(users);
  }

  res.json({ success: true, message: 'Progress saved' });
});

// --- Get all progress for a user --------------------------
// --- Save quiz progress ----------------------------------
app.post('/progress', (req, res) => {
  const { username, language, lesson, score } = req.body;

  // Validate presence of required fields
  if (!username || !language || lesson == null || score == null) {
    return res.status(400).json({ success: false, message: 'Missing required fields' });
  }

  // Optional: validate lesson and score as non-negative integers
  if (typeof lesson !== 'number' || lesson <= 0 || typeof score !== 'number' || score < 0) {
    return res.status(400).json({ success: false, message: 'Invalid lesson or score values' });
  }

  const users = readUsers();

  if (!userExists(users, username)) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  // Create language array if not exists
  if (!users[username].progress[language])
    users[username].progress[language] = [];

  // Avoid duplicate lesson entries
  const exists = users[username].progress[language]
    .find(p => p.lesson === lesson);

  if (!exists) {
    users[username].progress[language].push({ lesson, score });
    writeUsers(users);
  }

  res.json({ success: true, message: 'Progress saved' });
});

//-----------------------------------------------------------
//  Export for Testing or Start Server
//-----------------------------------------------------------
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`✅ API running at http://localhost:${PORT}`);
  });
} else {
  module.exports = app;
}
