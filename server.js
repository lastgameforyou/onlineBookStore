const express = require('express');
const bodyParser = require('body-parser');
const sqlite3 = require('sqlite3').verbose();
const app = express();
const port = 3000;

app.use(bodyParser.json());
app.use(express.static('public'));  

const db = new sqlite3.Database('books.db');

app.get('/books', (req, res) => {
  const { search } = req.query;
  const query = `
    SELECT * FROM books 
    WHERE title LIKE ? OR author LIKE ? OR provider LIKE ?`;
  
  db.all(query, [`%${search}%`, `%${search}%`, `%${search}%`], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/books', (req, res) => {
  const { title, img, author, provider, price } = req.body;
  const query = `INSERT INTO books (title, img, author, provider, price) VALUES (?, ?, ?, ?, ?)`;
  
  db.run(query, [title, img, author, provider, price], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: this.lastID });
  });
});

app.post('/books/update', (req, res) => {
  const { id, title, img, author, provider, price } = req.body;
  const updates = [];
  
  if (title) updates.push(`title = '${title}'`);
  if (img) updates.push(`img = '${img}'`);
  if (author) updates.push(`author = '${author}'`);
  if (provider) updates.push(`provider = '${provider}'`);
  if (price !== undefined) updates.push(`price = ${price}`);
  
  if (updates.length === 0) {
    return res.status(400).json({ error: 'No updates provided' });
  };
  
  const query = `UPDATE books SET ${updates.join(', ')} WHERE id = ?`;
  
  db.run(query, [id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ updated: this.changes });
  });
});

app.post('/books/delete', (req, res) => {
  const { id } = req.body;
  const query = `DELETE FROM books WHERE id = ?`;
  
  db.run(query, [id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ deleted: this.changes });
  });
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});