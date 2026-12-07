import { request } from './request.js';

export function fetchAuthors() {
  return request('/api/authors');
}

export function createAuthor(author) {
  return request('/api/authors', {
    method: 'POST',
    body: author,
  });
}

export function updateAuthor(id, changes) {
  return request(`/api/authors/${id}`, {
    method: 'PATCH',
    body: changes,
  });
}

export function deleteAuthor(id) {
  return request(`/api/authors/${id}`, {
    method: 'DELETE',
  });
}