import { request } from './request.js';

export function fetchBooks(params = {}) {
  const query = new URLSearchParams();
  if (params.status) query.set('status', params.status);
  if (params.genre) query.set('genre', params.genre);
  const suffix = query.toString() ? `?${query.toString()}` : '';
  return request(`/api/books${suffix}`);
}

export function fetchBook(id) {
  return request(`/api/books/${id}`);
}

export function createBook(book) {
  return request('/api/books', {
    method: 'POST',
    body: book,
  });
}

export function updateBook(id, book) {
  return request(`/api/books/${id}`, {
    method: 'PUT',
    body: book,
  });
}

export function patchBook(id, changes) {
  return request(`/api/books/${id}`, {
    method: 'PATCH',
    body: changes,
  });
}

export function deleteBook(id) {
  return request(`/api/books/${id}`, {
    method: 'DELETE',
  });
}

export function fetchStats() {
  return request('/api/stats');
}