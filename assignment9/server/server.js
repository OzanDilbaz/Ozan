import express from 'express';
import cors from 'cors';
import {
  listBooks,
  findBookById,
  addBook,
  replaceBook,
  removeBook,
  computeStats,
} from './booksStore.js';
import {
  parseId,
  validateBookBody,
  validatePatchBody,
  validateQuery,
} from './validate.js';

const PORT = process.env.PORT || 3000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

const app = express();

app.use(cors({ origin: CLIENT_ORIGIN }));
app.use(express.json());

app.get('/api/books', async (req, res) => {
  const { value, error } = validateQuery(req.query);
  if (error) {
    return res.status(400).json({ error });
  }

  const books = await listBooks(value);
  return res.status(200).json(books);
});

app.get('/api/books/:id', async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: 'id must be a positive integer' });
  }

  const book = await findBookById(id);
  if (!book) {
    return res.status(404).json({ error: 'Book not found' });
  }

  return res.status(200).json(book);
});

app.post('/api/books', async (req, res) => {
  const { value, error } = validateBookBody(req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  const result = await addBook(value);
  if (result.duplicate) {
    return res
      .status(409)
      .json({ error: 'A book with the same title and author already exists' });
  }

  return res
    .status(201)
    .location(`/api/books/${result.book.id}`)
    .json(result.book);
});

app.put('/api/books/:id', async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: 'id must be a positive integer' });
  }

  const { value, error } = validateBookBody(req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  const result = await replaceBook(id, value);
  if (result.notFound) {
    return res.status(404).json({ error: 'Book not found' });
  }
  if (result.duplicate) {
    return res
      .status(409)
      .json({ error: 'A book with the same title and author already exists' });
  }

  return res.status(200).json(result.book);
});

app.patch('/api/books/:id', async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: 'id must be a positive integer' });
  }

  const existing = await findBookById(id);
  if (!existing) {
    return res.status(404).json({ error: 'Book not found' });
  }

  const { value, error } = validatePatchBody(req.body, existing);
  if (error) {
    return res.status(400).json({ error });
  }

  const result = await replaceBook(id, value);
  if (result.duplicate) {
    return res
      .status(409)
      .json({ error: 'A book with the same title and author already exists' });
  }

  return res.status(200).json(result.book);
});

app.delete('/api/books/:id', async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: 'id must be a positive integer' });
  }

  const deleted = await removeBook(id);
  if (!deleted) {
    return res.status(404).json({ error: 'Book not found' });
  }

  return res.status(204).end();
});

app.get('/api/stats', async (req, res) => {
  const stats = await computeStats();
  return res.status(200).json(stats);
});

// Deliberate crash route to verify async error middleware (documented in README)
app.get('/api/crash', async (req, res) => {
  throw new Error('Simulated async failure');
});

app.use('/api', (req, res) => {
  return res.status(404).json({ error: 'Not found' });
});

app.use((err, req, res, next) => {
  if (
    err.type === 'entity.parse.failed' ||
    (err instanceof SyntaxError && err.status === 400 && 'body' in err)
  ) {
    return res.status(400).json({ error: 'Malformed JSON in request body' });
  }

  console.error(err);
  return res.status(500).json({ error: 'Something went wrong' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT} (CORS: ${CLIENT_ORIGIN})`);
});