const initialBooks = [
  {
    id: 1,
    title: 'Dune',
    author: 'Frank Herbert',
    year: 1965,
    genre: 'science',
    read: true,
    rating: 5,
  },
  {
    id: 2,
    title: 'The Name of the Wind',
    author: 'Patrick Rothfuss',
    year: 2007,
    genre: 'fantasy',
    read: true,
    rating: 5,
  },
  {
    id: 3,
    title: 'Sapiens',
    author: 'Yuval Noah Harari',
    year: 2011,
    genre: 'history',
    read: true,
    rating: 4,
  },
  {
    id: 4,
    title: 'Crime and Punishment',
    author: 'Fyodor Dostoevsky',
    year: 1866,
    genre: 'fiction',
    read: false,
    rating: null,
  },
  {
    id: 5,
    title: 'A Brief History of Time',
    author: 'Stephen Hawking',
    year: 1988,
    genre: 'science',
    read: true,
    rating: null,
  },
  {
    id: 6,
    title: 'The Hobbit',
    author: 'J.R.R. Tolkien',
    year: 1937,
    genre: 'fantasy',
    read: true,
    rating: 4,
  },
  {
    id: 7,
    title: 'Atomic Habits',
    author: 'James Clear',
    year: 2018,
    genre: 'non-fiction',
    read: false,
    rating: null,
  },
];

let books = initialBooks.map((book) => ({ ...book }));
let nextId = books.length + 1;

function delay(ms = 20) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function hasDuplicate(title, author, excludeId = null) {
  const normTitle = title.toLowerCase();
  const normAuthor = author.toLowerCase();

  return books.some(
    (b) =>
      b.id !== excludeId &&
      b.title.toLowerCase() === normTitle &&
      b.author.toLowerCase() === normAuthor
  );
}

export async function listBooks(options) {
  await delay();

  let result = books.filter((book) => {
    if (options.genre && book.genre !== options.genre) {
      return false;
    }
    if (options.read !== undefined && book.read !== options.read) {
      return false;
    }
    if (options.q) {
      const inTitle = book.title.toLowerCase().includes(options.q);
      const inAuthor = book.author.toLowerCase().includes(options.q);
      if (!inTitle && !inAuthor) {
        return false;
      }
    }
    return true;
  });

  const sorted = [...result].sort((a, b) => {
    const dir = options.order === 'desc' ? -1 : 1;

    if (!options.sort) {
      return (a.id - b.id) * dir;
    }

    if (options.sort === 'title' || options.sort === 'author') {
      return (
        a[options.sort].localeCompare(b[options.sort], undefined, {
          sensitivity: 'base',
        }) * dir
      );
    }

    if (options.sort === 'year') {
      return (a.year - b.year) * dir;
    }

    if (options.sort === 'rating') {
      if (a.rating === null && b.rating === null) return a.id - b.id;
      if (a.rating === null) return 1;
      if (b.rating === null) return -1;
      return (a.rating - b.rating) * dir;
    }

    return 0;
  });

  const startIndex = (options.page - 1) * options.limit;
  const paged = sorted.slice(startIndex, startIndex + options.limit);

  return paged.map((book) => ({ ...book }));
}

export async function findBookById(id) {
  await delay();
  const found = books.find((book) => book.id === id);
  return found ? { ...found } : null;
}

export async function addBook(data) {
  await delay();

  if (hasDuplicate(data.title, data.author)) {
    return { duplicate: true };
  }

  const created = {
    id: nextId,
    ...data,
  };
  nextId += 1;
  books = [...books, created];

  return { book: { ...created } };
}

export async function replaceBook(id, data) {
  await delay();

  const exists = books.some((book) => book.id === id);
  if (!exists) {
    return { notFound: true };
  }

  if (hasDuplicate(data.title, data.author, id)) {
    return { duplicate: true };
  }

  const updated = { id, ...data };
  books = books.map((book) => (book.id === id ? updated : book));

  return { book: { ...updated } };
}

export async function removeBook(id) {
  await delay();

  const exists = books.some((book) => book.id === id);
  if (!exists) {
    return false;
  }

  books = books.filter((book) => book.id !== id);
  return true;
}

export async function computeStats() {
  await delay();

  const total = books.length;
  const read = books.filter((b) => b.read).length;
  const unread = total - read;

  const ratedBooks = books.filter((b) => b.rating !== null);
  const averageRating =
    ratedBooks.length === 0
      ? null
      : Number(
          (
            ratedBooks.reduce((sum, b) => sum + b.rating, 0) /
            ratedBooks.length
          ).toFixed(2)
        );

  const byGenre = {};
  for (const book of books) {
    byGenre[book.genre] = (byGenre[book.genre] || 0) + 1;
  }

  return {
    total,
    read,
    unread,
    averageRating,
    byGenre,
  };
}