const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

async function request(path, options = {}) {
  const { method = 'GET', body, signal } = options;

  const headers = {};
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal,
  });

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    try {
      const data = await response.json();
      if (data && typeof data.error === 'string') {
        message = data.error;
      }
    } catch {
      // keep fallback message if response is not JSON
    }
    throw new Error(message);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export function fetchBooks(filters = {}, signal) {
  const params = new URLSearchParams();

  if (filters.q && filters.q.trim() !== '') {
    params.set('q', filters.q.trim());
  }
  if (filters.genre) {
    params.set('genre', filters.genre);
  }
  if (filters.read === 'true' || filters.read === 'false') {
    params.set('read', filters.read);
  }
  if (filters.sort) {
    params.set('sort', filters.sort);
  }
  if (filters.order) {
    params.set('order', filters.order);
  }
  if (filters.limit) {
    params.set('limit', String(filters.limit));
  }
  if (filters.page) {
    params.set('page', String(filters.page));
  }

  const query = params.toString();
  const path = query ? `/api/books?${query}` : '/api/books';

  return request(path, { signal });
}

export function createBook(bookData) {
  return request('/api/books', {
    method: 'POST',
    body: bookData,
  });
}

export function replaceBook(id, bookData) {
  return request(`/api/books/${id}`, {
    method: 'PUT',
    body: bookData,
  });
}

export function updateBook(id, partialData) {
  return request(`/api/books/${id}`, {
    method: 'PATCH',
    body: partialData,
  });
}

export function deleteBook(id) {
  return request(`/api/books/${id}`, {
    method: 'DELETE',
  });
}

export function fetchStats(signal) {
  return request('/api/stats', { signal });
}