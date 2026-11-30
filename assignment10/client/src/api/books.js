import { apiRequest } from "./client.js";

export async function getBooks(params = {}, signal) {
  const searchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") {
      searchParams.set(key, String(value));
    }
  }
  const query = searchParams.toString();
  const { data, headers } = await apiRequest(`/api/books${query ? `?${query}` : ""}`, { signal });
  const totalCount = Number(headers.get("X-Total-Count") ?? data.length);
  return { books: data, totalCount };
}

export async function getBookStats(signal) {
  const { data } = await apiRequest("/api/books/stats", { signal });
  return data;
}

export async function createBook(bookData) {
  const { data } = await apiRequest("/api/books", {
    method: "POST",
    body: JSON.stringify(bookData)
  });
  return data;
}

export async function updateBook(id, bookData) {
  const { data } = await apiRequest(`/api/books/${id}`, {
    method: "PUT",
    body: JSON.stringify(bookData)
  });
  return data;
}

export async function patchBook(id, partialData) {
  const { data } = await apiRequest(`/api/books/${id}`, {
    method: "PATCH",
    body: JSON.stringify(partialData)
  });
  return data;
}

export async function deleteBook(id) {
  await apiRequest(`/api/books/${id}`, {
    method: "DELETE"
  });
}