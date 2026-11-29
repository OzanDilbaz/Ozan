import { apiRequest } from "./client.js";

export async function getAuthors(signal) {
  const { data } = await apiRequest("/api/authors", { signal });
  return data;
}

export async function createAuthor(authorData) {
  const { data } = await apiRequest("/api/authors", {
    method: "POST",
    body: JSON.stringify(authorData)
  });
  return data;
}

export async function updateAuthor(id, authorData) {
  const { data } = await apiRequest(`/api/authors/${id}`, {
    method: "PUT",
    body: JSON.stringify(authorData)
  });
  return data;
}

export async function deleteAuthor(id) {
  await apiRequest(`/api/authors/${id}`, {
    method: "DELETE"
  });
}