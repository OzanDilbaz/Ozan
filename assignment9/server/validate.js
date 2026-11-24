export const VALID_GENRES = [
  'fiction',
  'non-fiction',
  'science',
  'history',
  'fantasy',
  'other',
];

const VALID_SORT_FIELDS = ['title', 'author', 'year', 'rating'];
const UPDATABLE_FIELDS = ['title', 'author', 'year', 'genre', 'read', 'rating'];

export function parseId(rawId) {
  if (typeof rawId !== 'string' || !/^[1-9]\d*$/.test(rawId)) {
    return null;
  }
  const num = Number(rawId);
  return Number.isSafeInteger(num) ? num : null;
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export function validateBookBody(body) {
  if (!isPlainObject(body)) {
    return { error: 'Request body must be a JSON object' };
  }

  if (typeof body.title !== 'string') {
    return { error: 'title must be a string' };
  }
  const title = body.title.trim();
  if (title.length < 1 || title.length > 100) {
    return { error: 'title must be between 1 and 100 characters' };
  }

  if (typeof body.author !== 'string') {
    return { error: 'author must be a string' };
  }
  const author = body.author.trim();
  if (author.length < 1 || author.length > 100) {
    return { error: 'author must be between 1 and 100 characters' };
  }

  const currentYear = new Date().getFullYear();
  if (
    typeof body.year !== 'number' ||
    !Number.isInteger(body.year) ||
    body.year < 1000 ||
    body.year > currentYear
  ) {
    return { error: `year must be an integer between 1000 and ${currentYear}` };
  }

  if (typeof body.genre !== 'string' || !VALID_GENRES.includes(body.genre)) {
    return { error: `genre must be one of: ${VALID_GENRES.join(', ')}` };
  }

  let read = false;
  if (body.read !== undefined) {
    if (typeof body.read !== 'boolean') {
      return { error: 'read must be a boolean' };
    }
    read = body.read;
  }

  let rating = null;
  if (body.rating !== undefined) {
    if (body.rating !== null) {
      if (
        typeof body.rating !== 'number' ||
        !Number.isInteger(body.rating) ||
        body.rating < 1 ||
        body.rating > 5
      ) {
        return { error: 'rating must be an integer between 1 and 5, or null' };
      }
      rating = body.rating;
    }
  }

  if (!read && rating !== null) {
    return { error: 'rating is only allowed when read is true' };
  }

  return {
    value: {
      title,
      author,
      year: body.year,
      genre: body.genre,
      read,
      rating,
    },
  };
}

export function validatePatchBody(body, existingBook) {
  if (!isPlainObject(body)) {
    return { error: 'Request body must be a JSON object' };
  }

  const merged = {
    title: existingBook.title,
    author: existingBook.author,
    year: existingBook.year,
    genre: existingBook.genre,
    read: existingBook.read,
    rating: existingBook.rating,
  };

  for (const field of UPDATABLE_FIELDS) {
    if (Object.hasOwn(body, field)) {
      merged[field] = body[field];
    }
  }

  return validateBookBody(merged);
}

export function validateQuery(query) {
  for (const [key, val] of Object.entries(query)) {
    if (Array.isArray(val)) {
      return { error: `Query parameter "${key}" cannot be repeated` };
    }
  }

  const result = {
    genre: undefined,
    read: undefined,
    q: undefined,
    sort: undefined,
    order: 'asc',
    limit: 50,
    page: 1,
  };

  if (query.genre !== undefined) {
    if (!VALID_GENRES.includes(query.genre)) {
      return { error: `Invalid genre. Allowed values: ${VALID_GENRES.join(', ')}` };
    }
    result.genre = query.genre;
  }

  if (query.read !== undefined) {
    if (query.read !== 'true' && query.read !== 'false') {
      return { error: 'read query parameter must be "true" or "false"' };
    }
    result.read = query.read === 'true';
  }

  if (query.q !== undefined) {
    if (typeof query.q !== 'string') {
      return { error: 'q must be a string' };
    }
    const trimmed = query.q.trim();
    if (trimmed.length > 0) {
      result.q = trimmed.toLowerCase();
    }
  }

  if (query.sort !== undefined) {
    if (!VALID_SORT_FIELDS.includes(query.sort)) {
      return { error: `Invalid sort field. Allowed values: ${VALID_SORT_FIELDS.join(', ')}` };
    }
    result.sort = query.sort;
  }

  if (query.order !== undefined) {
    if (query.order !== 'asc' && query.order !== 'desc') {
      return { error: 'order must be "asc" or "desc"' };
    }
    result.order = query.order;
  }

  if (query.limit !== undefined) {
    if (!/^[1-9]\d*$/.test(query.limit)) {
      return { error: 'limit must be an integer between 1 and 50' };
    }
    const parsedLimit = Number(query.limit);
    if (parsedLimit < 1 || parsedLimit > 50) {
      return { error: 'limit must be an integer between 1 and 50' };
    }
    result.limit = parsedLimit;
  }

  if (query.page !== undefined) {
    if (!/^[1-9]\d*$/.test(query.page)) {
      return { error: 'page must be a positive integer' };
    }
    result.page = Number(query.page);
  }

  return { value: result };
}