const db = require('../config/db');


// ================= SIGNUP =================
exports.signup = (req, res) => {
  const { fullName, username, email, password } = req.body;

  // Validation
  if (!fullName || !username || !email || !password) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  if (password.length < 6) {
    return res.status(400).json({
      message: 'Password must be at least 6 characters'
    });
  }

  // Check if user already exists
  const checkUser = "SELECT * FROM users WHERE username=? OR email=?";

  db.query(checkUser, [username, email], (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'DB error' });
    }

    if (result.length > 0) {
      return res.status(400).json({
        message: 'Username or Email already exists'
      });
    }

    // Insert new user
    const query = `
      INSERT INTO users (fullName, username, email, password)
      VALUES (?, ?, ?, ?)
    `;

    db.query(query, [fullName, username, email, password], (err, result) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ message: 'Error creating user' });
      }

      res.status(201).json({ message: 'User registered successfully' });
    });
  });
};


// ================= LOGIN =================
exports.login = (req, res) => {
  const { username, password } = req.body;

  // Validation
  if (!username || !password) {
    return res.status(400).json({
      message: 'Please enter username and password'
    });
  }

  const query = "SELECT * FROM users WHERE username=? AND password=?";

  db.query(query, [username, password], (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'DB error' });
    }

    if (results.length === 0) {
      return res.status(401).json({
        message: 'Sorry, your password was incorrect.'
      });
    }

    res.status(200).json({
      message: 'Login successful',
      user: results[0]
    });
  });
};