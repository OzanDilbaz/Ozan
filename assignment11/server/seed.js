import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import { User } from './models/User.js';
import { Author } from './models/Author.js';
import { Book } from './models/Book.js';

const MONGODB_URI = process.env.MONGODB_URI;
const SEED_PASSWORD = process.env.SEED_PASSWORD;

if (!MONGODB_URI) {
  console.error('MONGODB_URI is required');
  process.exit(1);
}

if (!SEED_PASSWORD || SEED_PASSWORD.length < 8) {
  console.error('SEED_PASSWORD is required and must be at least 8 characters');
  process.exit(1);
}

async function seed() {
  await mongoose.connect(MONGODB_URI);

  try {
    await Promise.all([Book.deleteMany({}), Author.deleteMany({}), User.deleteMany({})]);
    await Promise.all([User.syncIndexes(), Author.syncIndexes(), Book.syncIndexes()]);

    const passwordHash = await bcrypt.hash(SEED_PASSWORD, 12);

    const [alice, bob, admin] = await User.create([
      { email: 'alice@example.com', passwordHash, role: 'user' },
      { email: 'bob@example.com', passwordHash, role: 'user' },
      { email: 'admin@example.com', passwordHash, role: 'admin' },
    ]);

    const [orwell, leGuin, murakami, herbert, tolkien] = await Author.create([
      { name: 'George Orwell', country: 'United Kingdom', birthYear: 1903 },
      { name: 'Ursula K. Le Guin', country: 'United States', birthYear: 1929 },
      { name: 'Haruki Murakami', country: 'Japan', birthYear: 1949 },
      { name: 'Frank Herbert', country: 'United States', birthYear: 1920 },
      { name: 'J.R.R. Tolkien', country: 'United Kingdom', birthYear: 1892 },
    ]);

    await Book.create([
      {
        title: '1984',
        author: orwell._id,
        owner: alice._id,
        genre: 'Dystopian',
        status: 'finished',
        rating: 5,
        tags: ['classic', 'political'],
        notes: 'Finished in one weekend',
      },
      {
        title: 'Animal Farm',
        author: orwell._id,
        owner: alice._id,
        genre: 'Dystopian',
        status: 'finished',
        rating: 4,
        tags: ['satire'],
        notes: '',
      },
      {
        title: 'The Left Hand of Darkness',
        author: leGuin._id,
        owner: alice._id,
        genre: 'Science Fiction',
        status: 'reading',
        rating: null,
        tags: ['sci-fi', 'award-winner'],
        notes: 'Halfway through',
      },
      {
        title: 'Kafka on the Shore',
        author: murakami._id,
        owner: alice._id,
        genre: 'Fiction',
        status: 'want-to-read',
        rating: null,
        tags: [],
        notes: '',
      },
      {
        title: 'Dune',
        author: herbert._id,
        owner: bob._id,
        genre: 'Science Fiction',
        status: 'finished',
        rating: 5,
        tags: ['sci-fi', 'epic'],
        notes: 'Great worldbuilding',
      },
      {
        title: '1984',
        author: orwell._id,
        owner: bob._id,
        genre: 'Dystopian',
        status: 'reading',
        rating: null,
        tags: ['classic'],
        notes: 'Same title as Alice to verify per-owner uniqueness',
      },
      {
        title: 'Norwegian Wood',
        author: murakami._id,
        owner: bob._id,
        genre: 'Fiction',
        status: 'finished',
        rating: 4,
        tags: ['drama'],
        notes: '',
      },
      {
        title: 'A Wizard of Earthsea',
        author: leGuin._id,
        owner: bob._id,
        genre: 'Fantasy',
        status: 'want-to-read',
        rating: null,
        tags: ['fantasy'],
        notes: '',
      },
    ]);

    console.log('Seeded users:', alice.email, bob.email, admin.email);
    console.log('Seeded 5 authors and 8 books');
  } finally {
    await mongoose.disconnect();
  }
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});