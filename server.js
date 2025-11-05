const express = require('express');
const cors = require('cors');
const dns = require('dns');
const { URL } = require('url');

const app = express();

// Middleware
app.use(cors());
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(express.static('public'));

// In-memory database (untuk FCC sudah cukup)
const urls = {};
let counter = 1;

// Halaman utama
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/public/index.html');
});

// POST endpoint untuk membuat short URL
app.post('/api/shorturl', (req, res) => {
  const originalUrl = req.body.url;

  if (!originalUrl) return res.json({ error: 'invalid url' });

  let parsedUrl;
  try {
    parsedUrl = new URL(originalUrl);
  } catch {
    return res.json({ error: 'invalid url' });
  }

  // Hanya izinkan http / https
  if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
    return res.json({ error: 'invalid url' });
  }

  // Verifikasi DNS hostname
  dns.lookup(parsedUrl.hostname, (err) => {
    if (err) return res.json({ error: 'invalid url' });

    const shortUrl = counter++;
    urls[shortUrl] = originalUrl;

    res.json({
      original_url: originalUrl,
      short_url: shortUrl,
    });
  });
});

// Redirect berdasarkan short URL
app.get('/api/shorturl/:short', (req, res) => {
  const { short } = req.params;
  const original = urls[short];

  if (original) return res.redirect(original);
  res.json({ error: 'No short URL found for the given input' });
});

// Jalankan server
const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`✅ Server running on port ${port}`));
