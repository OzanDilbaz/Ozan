import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { User } from './models/User.js';
import { Author } from './models/Author.js';
import { Book } from './models/Book.js';
import { requireAuth, requireRole } from './middleware/auth.js';

const PORT = Number(process.env.PORT) || 3000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
const MONGODB_URI = process.env.MONGODB_URI;
const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1h';

if (!JWT_SECRET || JWT_SECRET.length < 32) {
  console.error('JWT_SECRET must be set and at least 32 characters long');
  process.exit(1);
}

if (!MONGODB_URI) {
  console.error('MONGODB_URI must be set');
  process.exit(1);
}

const BCRYPT_COST = 12;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VALID_STATUSES = ['want-to-read', 'reading', 'finished'];

let dummyPasswordHash = '';

const app = express();

function requestLogger(req, res, next) {
  const startedAt = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - startedAt;
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${duration}ms`);
  });
  next();
}

function validateId(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: 'Invalid id format' });
  }
  return next();
}

function parseBookInput(body, isPartial) {
  const data = {};
  const errors = [];

  if (!isPartial || body.title !== undefined) {
    if (typeof body.title !== 'string' || !body.title.trim()) {
      errors.push('Title is required and must be a non-empty string');
    } else {
      data.title = body.title.trim();
    }
  }

  if (!isPartial || body.author !== undefined) {
    if (typeof body.author !== 'string' || !mongoose.isValidObjectId(body.author)) {
      errors.push('Author must be a valid id');
    } else {
      data.author = body.author;
    }
  }

  if (!isPartial || body.genre !== undefined) {
    if (typeof body.genre !== 'string' || !body.genre.trim()) {
      errors.push('Genre is required and must be a non-empty string');
    } else {
      data.genre = body.genre.trim();
    }
  }

  if (body.status !== undefined) {
    if (typeof body.status !== 'string' || !VALID_STATUSES.includes(body.status)) {
      errors.push('Status must be want-to-read, reading, or finished');
    } else {
      data.status = body.status;
    }
  } else if (!isPartial) {
    data.status = 'want-to-read';
  }

  if (body.rating !== undefined) {
    if (body.rating === null || body.rating === '') {
      data.rating = null;
    } else if (typeof body.rating !== 'number' || Number.isNaN(body.rating) || body.rating < 1 || body.rating > 5) {
      errors.push('Rating must be a number between 1 and 5 or null');
    } else {
      data.rating = body.rating;
    }
  } else if (!isPartial) {
    data.rating = null;
  }

  if (body.tags !== undefined) {
    if (!Array.isArray(body.tags) || body.tags.some((t) => typeof t !== 'string')) {
      errors.push('Tags must be an array of strings');
    } else {
      data.tags = body.tags.map((t) => t.trim()).filter(Boolean);
    }
  } else if (!isPartial) {
    data.tags = [];
  }

  if (body.notes !== undefined) {
    if (typeof body.notes !== 'string') {
      errors.push('Notes must be a string');
    } else {
      data.notes = body.notes.trim();
    }
  } else if (!isPartial) {
    data.notes = '';
  }

  return { data, errors };
}

app.use(requestLogger);
app.use(
  cors({
    origin: CLIENT_ORIGIN,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);
app.use(express.json());

app.post('/api/auth/register', async (req, res, next) => {
  try {
    const { email, password } = req.body ?? {};

    if (typeof email !== 'string' || typeof password !== 'string') {
      return res.status(400).json({ error: 'Email and password must be strings' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (!EMAIL_PATTERN.test(normalizedEmail)) {
      return res.status(400).json({ error: 'Please provide a valid email address' });
    }

    if (password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters long' });
    }

    if (Buffer.byteLength(password, 'utf8') > 72) {
      return res.status(400).json({ error: 'Password must be at most 72 bytes long' });
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_COST);

    const user = await User.create({
      email: normalizedEmail,
      passwordHash,
      role: 'user',
    });

    return res.status(201).json(user);
  } catch (err) {
    return next(err);
  }
});

app.post('/api/auth/login', async (req, res, next) => {
  try {
    const { email, password } = req.body ?? {};

    if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
      return res.status(400).json({ error: 'Email and password must be non-empty strings' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');

    const hashToCheck = user ? user.passwordHash : dummyPasswordHash;
    const isMatch = await bcrypt.compare(password, hashToCheck);

    if (!user || !isMatch) {
      res.set('WWW-Authenticate', 'Bearer');
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = jwt.sign(
      { sub: user.id, role: user.role },
      JWT_SECRET,
      { algorithm: 'HS256', expiresIn: JWT_EXPIRES_IN }
    );

    return res.status(200).json({
      token,
      user: user.toJSON(),
    });
  } catch (err) {
    return next(err);
  }
});

app.use('/api/me', requireAuth);
app.use('/api/books', requireAuth);
app.use('/api/stats', requireAuth);
app.use('/api/authors', requireAuth);

app.get('/api/me', (req, res) => {
  return res.status(200).json(req.user);
});

app.get('/api/stats', async (req, res, next) => {
  try {
    const books = await Book.find({ owner: req.user._id });

    const byStatus = {
      'want-to-read': 0,
      reading: 0,
      finished: 0,
    };
    const byGenre = {};
    let ratedCount = 0;
    let ratingSum = 0;

    for (const book of books) {
      if (byStatus[book.status] !== undefined) {
        byStatus[book.status] += 1;
      }
      byGenre[book.genre] = (byGenre[book.genre] || 0) + 1;
      if (typeof book.rating === 'number') {
        ratedCount += 1;
        ratingSum += book.rating;
      }
    }

    return res.status(200).json({
      totalBooks: books.length,
      byStatus,
      byGenre,
      ratedCount,
      averageRating: ratedCount > 0 ? Number((ratingSum / ratedCount).toFixed(2)) : null,
    });
  } catch (err) {
    return next(err);
  }
});

app.get('/api/books', async (req, res, next) => {
  try {
    const filter = { owner: req.user._id };

    if (typeof req.query.status === 'string' && VALID_STATUSES.includes(req.query.status)) {
      filter.status = req.query.status;
    }

    if (typeof req.query.genre === 'string' && req.query.genre.trim()) {
      filter.genre = req.query.genre.trim();
    }

    const books = await Book.find(filter)
      .populate('author', 'name country birthYear')
      .sort({ createdAt: -1 });

    return res.status(200).json(books);
  } catch (err) {
    return next(err);
  }
});

app.get('/api/books/:id', validateId, async (req, res, next) => {
  try {
    const book = await Book.findOne({ _id: req.params.id, owner: req.user._id }).populate(
      'author',
      'name country birthYear'
    );

    if (!book) {
      return res.status(404).json({ error: 'Book not found' });
    }

    return res.status(200).json(book);
  } catch (err) {
    return next(err);
  }
});

app.post('/api/books', async (req, res, next) => {
  try {
    const { data, errors } = parseBookInput(req.body ?? {}, false);
    if (errors.length > 0) {
      return res.status(400).json({ error: errors.join('; ') });
    }

    const authorExists = await Author.exists({ _id: data.author });
    if (!authorExists) {
      return res.status(404).json({ error: 'Author not found' });
    }

    const book = await Book.create({
      ...data,
      owner: req.user._id,
    });

    await book.populate('author', 'name country birthYear');
    return res.status(201).json(book);
  } catch (err) {
    return next(err);
  }
});

app.put('/api/books/:id', validateId, async (req, res, next) => {
  try {
    const { data, errors } = parseBookInput(req.body ?? {}, false);
    if (errors.length > 0) {
      return res.status(400).json({ error: errors.join('; ') });
    }

    const authorExists = await Author.exists({ _id: data.author });
    if (!authorExists) {
      return res.status(404).json({ error: 'Author not found' });
    }

    const book = await Book.findOneAndUpdate(
      { _id: req.params.id, owner: req.user._id },
      { ...data, owner: req.user._id },
      { new: true, runValidators: true }
    ).populate('author', 'name country birthYear');

    if (!book) {
      return res.status(404).json({ error: 'Book not found' });
    }

    return res.status(200).json(book);
  } catch (err) {
    return next(err);
  }
});

app.patch('/api/books/:id', validateId, async (req, res, next) => {
  try {
    const { data, errors } = parseBookInput(req.body ?? {}, true);
    if (errors.length > 0) {
      return res.status(400).json({ error: errors.join('; ') });
    }

    if (Object.keys(data).length === 0) {
      return res.status(400).json({ error: 'No valid fields provided for update' });
    }

    if (data.author) {
      const authorExists = await Author.exists({ _id: data.author });
      if (!authorExists) {
        return res.status(404).json({ error: 'Author not found' });
      }
    }

    const book = await Book.findOneAndUpdate(
      { _id: req.params.id, owner: req.user._id },
      { $set: data },
      { new: true, runValidators: true }
    ).populate('author', 'name country birthYear');

    if (!book) {
      return res.status(404).json({ error: 'Book not found' });
    }

    return res.status(200).json(book);
  } catch (err) {
    return next(err);
  }
});

app.delete('/api/books/:id', validateId, async (req, res, next) => {
  try {
    const deleted = await Book.findOneAndDelete({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!deleted) {
      return res.status(404).json({ error: 'Book not found' });
    }

    return res.status(204).end();
  } catch (err) {
    return next(err);
  }
});

app.get('/api/authors', async (req, res, next) => {
  try {
    const authors = await Author.find().sort({ name: 1 });
    return res.status(200).json(authors);
  } catch (err) {
    return next(err);
  }
});

app.get('/api/authors/:id', validateId, async (req, res, next) => {
  try {
    const author = await Author.findById(req.params.id);
    if (!author) {
      return res.status(404).json({ error: 'Author not found' });
    }
    return res.status(200).json(author);
  } catch (err) {
    return next(err);
  }
});

app.post('/api/authors', async (req, res, next) => {
  try {
    const { name, country, birthYear } = req.body ?? {};
    if (typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({ error: 'Author name is required' });
    }

    const payload = { name: name.trim() };

    if (country !== undefined) {
      if (typeof country !== 'string') {
        return res.status(400).json({ error: 'Country must be a string' });
      }
      payload.country = country.trim();
    }

    if (birthYear !== undefined && birthYear !== null && birthYear !== '') {
      if (typeof birthYear !== 'number' || Number.isNaN(birthYear)) {
        return res.status(400).json({ error: 'Birth year must be a number' });
      }
      payload.birthYear = birthYear;
    }

    const author = await Author.create(payload);
    return res.status(201).json(author);
  } catch (err) {
    return next(err);
  }
});

app.patch('/api/authors/:id', validateId, requireRole('admin'), async (req, res, next) => {
  try {
    const { name, country, birthYear } = req.body ?? {};
    const updates = {};

    if (name !== undefined) {
      if (typeof name !== 'string' || !name.trim()) {
        return res.status(400).json({ error: 'Author name must be a non-empty string' });
      }
      updates.name = name.trim();
    }

    if (country !== undefined) {
      if (typeof country !== 'string') {
        return res.status(400).json({ error: 'Country must be a string' });
      }
      updates.country = country.trim();
    }

    if (birthYear !== undefined) {
      if (birthYear === null || birthYear === '') {
        updates.birthYear = null;
      } else if (typeof birthYear !== 'number' || Number.isNaN(birthYear)) {
        return res.status(400).json({ error: 'Birth year must be a number or null' });
      } else {
        updates.birthYear = birthYear;
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: 'No valid fields provided for update' });
    }

    const author = await Author.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!author) {
      return res.status(404).json({ error: 'Author not found' });
    }

    return res.status(200).json(author);
  } catch (err) {
    return next(err);
  }
});

app.delete('/api/authors/:id', validateId, requireRole('admin'), async (req, res, next) => {
  try {
    const author = await Author.findById(req.params.id);
    if (!author) {
      return res.status(404).json({ error: 'Author not found' });
    }

    const hasBooks = await Book.exists({ author: req.params.id });
    if (hasBooks) {
      return res.status(409).json({ error: 'Cannot delete an author who still has books' });
    }

    await Author.deleteOne({ _id: req.params.id });
    return res.status(204).end();
  } catch (err) {
    return next(err);
  }
});

app.use('/api', (req, res) => {
  return res.status(404).json({ error: 'API route not found' });
});

app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ error: 'Malformed JSON in request body' });
  }

  if (err.code === 11000) {
    if (err.keyPattern?.email) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }
    if (err.keyPattern?.name) {
      return res.status(409).json({ error: 'An author with this name already exists' });
    }
    return res.status(409).json({ error: 'A duplicate record already exists' });
  }

  if (err.name === 'ValidationError') {
    return res.status(400).json({ error: err.message });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({ error: 'Invalid identifier' });
  }

  console.error(err);
  return res.status(500).json({ error: 'Internal server error' });
});

async function start() {
  dummyPasswordHash = await bcrypt.hash('dummy-password-for-timing-balance', BCRYPT_COST);
  await mongoose.connect(MONGODB_URI);
  await Promise.all([User.init(), Author.init(), Book.init()]);
  app.listen(PORT, () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});