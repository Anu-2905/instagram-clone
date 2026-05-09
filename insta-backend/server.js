const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const multer = require('multer');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const path = require('path');

const app = express();

// ================= MIDDLEWARE =================
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const SECRET = "insta_secret_key";

// ================= IMAGE STORAGE =================
const storage = multer.diskStorage({
  destination: 'uploads/',
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

app.use('/uploads', express.static('uploads'));

// ================= DATABASE =================
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'Anu@2905',
  database: 'instagram_db'
});

db.connect(err => {
  if (err) console.log('❌ DB Error:', err);
  else console.log('✅ DB Connected');
});

// ================= AUTH MIDDLEWARE =================
function verifyToken(req, res, next) {
  const token = req.headers['authorization'];

  if (!token) return res.status(403).json({ message: 'No token' });

  jwt.verify(token, SECRET, (err, decoded) => {
    if (err) return res.status(401).json({ message: 'Invalid token' });

    req.user = decoded;
    next();
  });
}

// ================= AUTH =================

// SIGNUP
app.post('/signup', async (req, res) => {
  const { fullName, username, email, password } = req.body;

  if (!fullName || !username || !email || !password) {
    return res.status(400).json({ message: 'All fields required' });
  }

  try {
    const hash = await bcrypt.hash(password, 10);

    db.query(
      'INSERT INTO users (fullName, username, email, password) VALUES (?, ?, ?, ?)',
      [fullName, username, email, hash],
      (err) => {
        if (err) return res.status(500).json({ message: 'Signup error' });
        res.json({ message: 'Signup success' });
      }
    );

  } catch {
    res.status(500).json({ message: 'Error in signup' });
  }
});

// LOGIN
app.post('/login', (req, res) => {
  const { username, password } = req.body;

  db.query('SELECT * FROM users WHERE username = ?', [username], async (err, result) => {
    if (err) return res.status(500).json({ message: 'Server error' });

    if (result.length === 0) {
      return res.status(401).json({ message: 'User not found' });
    }

    const user = result[0];
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ message: 'Wrong password' });
    }

    const token = jwt.sign(
      { id: user.id, username: user.username },
      SECRET,
      { expiresIn: '1d' }
    );

    res.json({ message: 'Login success', token, user });
  });
});

// ================= POSTS =================

app.get('/posts', verifyToken, (req, res) => {
  db.query('SELECT * FROM posts ORDER BY id DESC', (err, result) => {
    if (err) return res.status(500).send(err);
    res.json(result);
  });
});

app.post('/posts', verifyToken, upload.single('image'), (req, res) => {
  const { caption } = req.body;

  if (!req.file) {
    return res.status(400).json({ message: 'Image required' });
  }

  const image = `http://localhost:3000/uploads/${req.file.filename}`;

  db.query(
    'INSERT INTO posts (username, caption, image) VALUES (?, ?, ?)',
    [req.user.username, caption, image],
    (err) => {
      if (err) return res.status(500).send(err);
      res.json({ message: 'Post uploaded' });
    }
  );
});

// ================= COMMENTS =================

app.post('/comments', verifyToken, (req, res) => {
  const { post_id, text } = req.body;

  db.query(
    'INSERT INTO comments (post_id, text) VALUES (?, ?)',
    [post_id, text],
    (err) => {
      if (err) return res.status(500).send(err);
      res.json({ message: 'Comment added' });
    }
  );
});

app.get('/comments/:postId', verifyToken, (req, res) => {
  db.query(
    'SELECT * FROM comments WHERE post_id=?',
    [req.params.postId],
    (err, result) => {
      if (err) return res.status(500).send(err);
      res.json(result);
    }
  );
});

// ================= PROFILE =================

app.post('/profile/upload', verifyToken, upload.single('image'), (req, res) => {

  if (!req.file) return res.status(400).json({ message: 'Image required' });

  const imageUrl = `http://localhost:3000/uploads/${req.file.filename}`;

  db.query(
    'UPDATE users SET profilePic = ? WHERE id = ?',
    [imageUrl, req.user.id],
    (err) => {
      if (err) return res.status(500).json({ message: 'Upload failed' });

      res.json({ profilePic: imageUrl });
    }
  );
});

app.put('/profile/update', verifyToken, (req, res) => {
  const { fullName, email } = req.body;

  db.query(
    'UPDATE users SET fullName=?, email=? WHERE id=?',
    [fullName, email, req.user.id],
    (err) => {
      if (err) return res.status(500).json({ message: 'Update failed' });

      res.json({ fullName, email });
    }
  );
});

// ================= USERS =================

// USERS WITH FOLLOW STATUS (IMPORTANT)
app.get('/users-with-follow', verifyToken, (req, res) => {

  const currentUserId = req.user.id;

  const query = `
    SELECT 
      u.id, 
      u.username, 
      u.fullName, 
      u.profilePic,
      IF(f.follower_id IS NOT NULL, true, false) AS following
    FROM users u
    LEFT JOIN follows f 
      ON u.id = f.following_id 
      AND f.follower_id = ?
    WHERE u.id != ?
  `;

  db.query(query, [currentUserId, currentUserId], (err, result) => {
    if (err) return res.status(500).send(err);
    res.json(result);
  });

});

// FOLLOW
app.post('/follow/:id', verifyToken, (req, res) => {

  db.query(
    `INSERT INTO follows (follower_id, following_id)
     SELECT ?, ?
     WHERE NOT EXISTS (
       SELECT 1 FROM follows 
       WHERE follower_id=? AND following_id=?
     )`,
    [req.user.id, req.params.id, req.user.id, req.params.id],
    (err) => {
      if (err) return res.status(500).json({ message: 'Follow failed' });
      res.json({ message: 'Followed' });
    }
  );

});

// UNFOLLOW
app.delete('/unfollow/:id', verifyToken, (req, res) => {

  db.query(
    'DELETE FROM follows WHERE follower_id=? AND following_id=?',
    [req.user.id, req.params.id],
    (err) => {
      if (err) return res.status(500).json({ message: 'Unfollow failed' });
      res.json({ message: 'Unfollowed' });
    }
  );

});

// FOLLOW COUNT
app.get('/follow/count/:id', verifyToken, (req, res) => {

  const userId = req.params.id;

  db.query(
    'SELECT COUNT(*) AS followers FROM follows WHERE following_id=?',
    [userId],
    (err, f1) => {

      db.query(
        'SELECT COUNT(*) AS following FROM follows WHERE follower_id=?',
        [userId],
        (err, f2) => {

          res.json({
            followers: f1[0].followers,
            following: f2[0].following
          });

        }
      );
    }
  );

});

// ================= SERVER =================
app.listen(3000, () => {
  console.log('🚀 SERVER RUNNING ON 3000');
});