import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "./config/db.js";
import { Author } from "./models/Author.js";
import { Book } from "./models/Book.js";

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/readinglist";

const seedAuthors = [
  {
    name: "Frank Herbert",
    country: "United States",
    birthYear: 1920,
    bio: "Science fiction author best known for the Dune saga."
  },
  {
    name: "George Orwell",
    country: "United Kingdom",
    birthYear: 1903,
    bio: "Novelist and essayist known for dystopian and political fiction."
  },
  {
    name: "Ursula K. Le Guin",
    country: "United States",
    birthYear: 1929,
    bio: "Author of speculative fiction including Earthsea and Hainish Cycle."
  },
  {
    name: "Robert C. Martin",
    country: "United States",
    birthYear: 1952,
    bio: "Software engineer and author focused on clean software craftsmanship."
  },
  {
    name: "Sabahattin Ali",
    country: "Turkey",
    birthYear: 1907,
    bio: "Turkish novelist, short-story writer, and poet."
  }
];

async function seed() {
  try {
    await connectDB(MONGODB_URI);

    await Book.deleteMany({});
    await Author.deleteMany({});

    const createdAuthors = await Author.insertMany(seedAuthors);
    const byName = Object.fromEntries(createdAuthors.map((a) => [a.name, a._id]));

    const seedBooks = [
      {
        title: "Dune",
        author: byName["Frank Herbert"],
        status: "finished",
        rating: 5,
        pages: 688,
        year: 1965,
        tags: ["sci-fi", "classic", "politics"],
        notes: "Rich world-building on Arrakis."
      },
      {
        title: "Dune Messiah",
        author: byName["Frank Herbert"],
        status: "reading",
        rating: null,
        pages: 336,
        year: 1969,
        tags: ["sci-fi", "sequel"],
        notes: "Currently halfway through."
      },
      {
        title: "1984",
        author: byName["George Orwell"],
        status: "finished",
        rating: 5,
        pages: 328,
        year: 1949,
        tags: ["dystopia", "classic", "politics"],
        notes: "Timeless warning about surveillance."
      },
      {
        title: "Animal Farm",
        author: byName["George Orwell"],
        status: "finished",
        rating: 4,
        pages: 112,
        year: 1945,
        tags: ["satire", "classic", "politics"],
        notes: "Sharp political allegory."
      },
      {
        title: "A Wizard of Earthsea",
        author: byName["Ursula K. Le Guin"],
        status: "finished",
        rating: 5,
        pages: 205,
        year: 1968,
        tags: ["fantasy", "classic"],
        notes: "Lyrical prose and thoughtful magic system."
      },
      {
        title: "The Left Hand of Darkness",
        author: byName["Ursula K. Le Guin"],
        status: "want-to-read",
        rating: null,
        pages: 304,
        year: 1969,
        tags: ["sci-fi", "philosophy"],
        notes: "Recommended for next month."
      },
      {
        title: "Clean Code",
        author: byName["Robert C. Martin"],
        status: "finished",
        rating: 4,
        pages: 464,
        year: 2008,
        tags: ["programming", "software"],
        notes: "Solid conventions for readable code."
      },
      {
        title: "Clean Architecture",
        author: byName["Robert C. Martin"],
        status: "reading",
        rating: null,
        pages: 432,
        year: 2017,
        tags: ["programming", "architecture"],
        notes: "Good breakdown of dependency boundaries."
      },
      {
        title: "Madonna in a Fur Coat",
        author: byName["Sabahattin Ali"],
        status: "finished",
        rating: 5,
        pages: 160,
        year: 1943,
        tags: ["classic", "literature", "turkish"],
        notes: "Memorable character study."
      },
      {
        title: "Kuyucakli Yusuf",
        author: byName["Sabahattin Ali"],
        status: "want-to-read",
        rating: null,
        pages: 222,
        year: 1937,
        tags: ["classic", "turkish"],
        notes: "Queued on the reading list."
      }
    ];

    await Book.insertMany(seedBooks);
    console.log(`Seeded ${createdAuthors.length} authors and ${seedBooks.length} books.`);
  } catch (err) {
    console.error("Seed failed:", err);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

seed();