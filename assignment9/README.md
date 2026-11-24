# Reading List — Full-Stack App (Express 5 + React)

A full-stack personal reading list application built with an **Express 5** REST API (in-memory store with manual validation and CORS) and a **React + Vite** frontend using the native Fetch API.

## Project Structure

```text
assignment9/
├── server/
│   ├── server.js        # Express 5 routes, CORS, 404 fallback, error middleware
│   ├── booksStore.js    # In-memory book store with initial seed data
│   ├── validate.js      # Manual validation for IDs, payloads, and query params
│   └── package.json
├── client/
│   ├── .env.example     # VITE_API_BASE_URL=http://localhost:3000
│   ├── src/
│   │   ├── api/books.js
│   │   ├── components/
│   │   │   ├── BookFilters.jsx
│   │   │   ├── BookForm.jsx
│   │   │   ├── BookItem.jsx
│   │   │   ├── BookList.jsx
│   │   │   └── StatsPanel.jsx
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   └── package.json
├── .gitignore
└── README.md
```

## Setup & Running Locally

### 1. Start the Backend Server
```bash
cd server
npm install
npm run dev
```
The server starts on `http://localhost:3000` and allows cross-origin requests from `http://localhost:5173`.

### 2. Start the Frontend Client
```bash
cd client
cp .env.example .env
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

## API Endpoints

| Method | Endpoint | Description | Success Status |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/books` | List books with optional `genre`, `read`, `q`, `sort`, `order` query params | `200 OK` |
| `GET` | `/api/books/:id` | Get a single book by numeric ID | `200 OK` |
| `POST` | `/api/books` | Create a new book (returns `Location` header) | `201 Created` |
| `PUT` | `/api/books/:id` | Full replacement of an existing book | `200 OK` |
| `PATCH` | `/api/books/:id` | Partial update of an existing book | `200 OK` |
| `DELETE` | `/api/books/:id` | Delete a book by ID | `204 No Content` |
| `GET` | `/api/stats` | Get reading statistics (`total`, `read`, `unread`, `averageRating`, `byGenre`) | `200 OK` |

---

## Testing Evidence (`curl --include`)

### 1. Initial Stats (`GET /api/stats`)
```bash
curl --include "http://localhost:3000/api/stats"
```
```http
HTTP/1.1 200 OK
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Content-Type: application/json; charset=utf-8
Content-Length: 127
ETag: W/"7f-we+t3oScy231TbUIfKtJA2DYCrM"
Date: Tue, 24 Nov 2026 15:37:37 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"total":7,"read":5,"unread":2,"averageRating":4.5,"byGenre":{"science":2,"fantasy":2,"history":1,"fiction":1,"non-fiction":1}}
```

### 2. List Books with Filter & Sort (`GET /api/books?genre=fantasy&sort=year&order=desc`)
```bash
curl --include "http://localhost:3000/api/books?genre=fantasy&sort=year&order=desc"
```
```http
HTTP/1.1 200 OK
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Content-Type: application/json; charset=utf-8
Content-Length: 231
ETag: W/"e7-rbPjOxUC6nKBw2QfiDRB1FWRQZQ"
Date: Tue, 24 Nov 2026 15:37:37 GMT
Connection: keep-alive
Keep-Alive: timeout=5

[{"id":2,"title":"The Name of the Wind","author":"Patrick Rothfuss","year":2007,"genre":"fantasy","read":true,"rating":5},{"id":6,"title":"The Hobbit","author":"J.R.R. Tolkien","year":1937,"genre":"fantasy","read":true,"rating":4}]
```

### 3. Single Book (`GET /api/books/1`)
```bash
curl --include "http://localhost:3000/api/books/1"
```
```http
HTTP/1.1 200 OK
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Content-Type: application/json; charset=utf-8
Content-Length: 101
ETag: W/"65-imtguC0biqtv8FVKP54vGf/dVoY"
Date: Tue, 24 Nov 2026 15:37:37 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"id":1,"title":"Dune","author":"Frank Herbert","year":1965,"genre":"science","read":true,"rating":5}
```

### 4. Create Book (`POST /api/books` -> `201 Created`)
```bash
curl --include -X POST "http://localhost:3000/api/books" \
  -H "Content-Type: application/json" \
  -d '{"title":"1984","author":"George Orwell","year":1949,"genre":"fiction","read":true,"rating":5}'
```
```http
HTTP/1.1 201 Created
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Location: /api/books/8
Content-Type: application/json; charset=utf-8
Content-Length: 101
ETag: W/"65-/O+pszMWSrnvy/aUpdSBHUDLIAM"
Date: Tue, 24 Nov 2026 15:37:37 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"id":8,"title":"1984","author":"George Orwell","year":1949,"genre":"fiction","read":true,"rating":5}
```

### 5. Invalid Body Validation (`POST /api/books` -> `400 Bad Request`)
```bash
curl --include -X POST "http://localhost:3000/api/books" \
  -H "Content-Type: application/json" \
  -d '{"title":"Bad Book","author":"Someone","year":2020,"genre":"fiction","read":false,"rating":4}'
```
```http
HTTP/1.1 400 Bad Request
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Content-Type: application/json; charset=utf-8
Content-Length: 52
ETag: W/"34-tutnrkMPv75sLEC3ZfFbKik8k2U"
Date: Tue, 24 Nov 2026 15:37:37 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"rating is only allowed when read is true"}
```

### 6. Repeated Query Parameter (`GET /api/books?genre=fiction&genre=history` -> `400 Bad Request`)
```bash
curl --include "http://localhost:3000/api/books?genre=fiction&genre=history"
```
```http
HTTP/1.1 400 Bad Request
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Content-Type: application/json; charset=utf-8
Content-Length: 56
ETag: W/"38-SeWH87+No1RivvkqSOSUxteKS98"
Date: Tue, 24 Nov 2026 15:37:37 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Query parameter \"genre\" cannot be repeated"}
```

### 7. Non-Existent Book (`GET /api/books/999` -> `404 Not Found`)
```bash
curl --include "http://localhost:3000/api/books/999"
```
```http
HTTP/1.1 404 Not Found
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Content-Type: application/json; charset=utf-8
Content-Length: 26
ETag: W/"1a-9K7Ys+5Z9m3qczPTmMk82VGBL7g"
Date: Tue, 24 Nov 2026 15:37:37 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Book not found"}
```

### 8. Duplicate Title & Author (`POST /api/books` -> `409 Conflict`)
```bash
curl --include -X POST "http://localhost:3000/api/books" \
  -H "Content-Type: application/json" \
  -d '{"title":"dune","author":"frank herbert","year":1965,"genre":"science"}'
```
```http
HTTP/1.1 409 Conflict
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Content-Type: application/json; charset=utf-8
Content-Length: 64
ETag: W/"40-Y8ZVtnRDFrTFCmvse+K/kdGoMVg"
Date: Tue, 24 Nov 2026 15:37:37 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"A book with the same title and author already exists"}
```

### 9. Full Update (`PUT /api/books/4` -> `200 OK`)
```bash
curl --include -X PUT "http://localhost:3000/api/books/4" \
  -H "Content-Type: application/json" \
  -d '{"title":"Crime and Punishment","author":"Fyodor Dostoevsky","year":1866,"genre":"fiction","read":true,"rating":5}'
```
```http
HTTP/1.1 200 OK
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Content-Type: application/json; charset=utf-8
Content-Length: 121
ETag: W/"79-kFOG02kaRCsy7gyfg1UN143qDr8"
Date: Tue, 24 Nov 2026 15:37:37 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"id":4,"title":"Crime and Punishment","author":"Fyodor Dostoevsky","year":1866,"genre":"fiction","read":true,"rating":5}
```

### 10. Partial Update (`PATCH /api/books/4` -> `200 OK`)
```bash
curl --include -X PATCH "http://localhost:3000/api/books/4" \
  -H "Content-Type: application/json" \
  -d '{"rating":4}'
```
```http
HTTP/1.1 200 OK
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Content-Type: application/json; charset=utf-8
Content-Length: 121
ETag: W/"79-Z8NLBUepnmPlsRndd50dEixg8Hs"
Date: Tue, 24 Nov 2026 15:37:37 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"id":4,"title":"Crime and Punishment","author":"Fyodor Dostoevsky","year":1866,"genre":"fiction","read":true,"rating":4}
```

### 11. Delete Book (`DELETE /api/books/7` -> `204 No Content`, then `404 Not Found`)
```bash
curl --include -X DELETE "http://localhost:3000/api/books/7"
curl --include -X DELETE "http://localhost:3000/api/books/7"
```
```http
HTTP/1.1 204 No Content
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Date: Tue, 24 Nov 2026 15:37:37 GMT
Connection: keep-alive
Keep-Alive: timeout=5
```
```http
HTTP/1.1 404 Not Found
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Content-Type: application/json; charset=utf-8
Content-Length: 26
ETag: W/"1a-9K7Ys+5Z9m3qczPTmMk82VGBL7g"
Date: Tue, 24 Nov 2026 15:37:37 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Book not found"}
```

### 12. Updated Stats After Mutations (`GET /api/stats`)
```bash
curl --include "http://localhost:3000/api/stats"
```
```http
HTTP/1.1 200 OK
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Content-Type: application/json; charset=utf-8
Content-Length: 111
ETag: W/"6f-/XO5MbsUQ3zLDHc/M/5U4k3WRZE"
Date: Tue, 24 Nov 2026 15:37:37 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"total":7,"read":7,"unread":0,"averageRating":4.5,"byGenre":{"science":2,"fantasy":2,"history":1,"fiction":2}}
```

---

## CORS Preflight (`OPTIONS`) Observation

When testing the React frontend (`http://localhost:5173`) against the Express API (`http://localhost:3000`) in Chrome DevTools (**Network** tab):

* **`GET /api/books` and `GET /api/stats`**: These are CORS *simple requests* (standard `GET` without custom headers), so the browser sends them directly without a preflight request. The server responds with `Access-Control-Allow-Origin: http://localhost:5173` and `Vary: Origin`.
* **`POST /api/books`, `PUT /api/books/:id`, `PATCH /api/books/:id`, and `DELETE /api/books/:id`**: Because `POST`/`PUT`/`PATCH` send `Content-Type: application/json` (a non-safelisted header value) and `PUT`/`PATCH`/`DELETE` are non-simple HTTP methods, the browser automatically sends an **`OPTIONS` preflight request** first with `Access-Control-Request-Method` and `Access-Control-Request-Headers: content-type`. The Express `cors()` middleware responds with `204 No Content` and the required `Access-Control-Allow-Origin`, `Access-Control-Allow-Methods`, and `Access-Control-Allow-Headers` headers, allowing the actual request to proceed.

---

## Design & Reasoning Notes

1. **`PUT` vs `PATCH`**: `PUT /api/books/:id` requires a complete book resource and replaces all mutable fields (resetting omitted optional fields like `rating` to `null`), whereas `PATCH /api/books/:id` accepts only the fields being changed (such as toggling `read` or updating `rating`) and validates the merged result against business rules (e.g., clearing `rating` or rejecting a rating when `read` is `false`).
2. **`201 Created` with `Location` & `204 No Content`**: `POST /api/books` returns `201 Created` alongside `Location: /api/books/:id` so clients know the canonical URI of the newly created resource. `DELETE /api/books/:id` returns `204 No Content` with an empty body because the resource no longer exists, and repeating the same `DELETE` returns `404 Not Found`.
3. **Why `AbortController` is used in React**: When a user types quickly into the search bar or switches filters rapidly, multiple `GET /api/books` requests can be in flight simultaneously. Passing an `AbortController` signal to `fetch` and aborting in the `useEffect` cleanup prevents stale responses from older requests from overwriting newer results (race conditions).
4. **Why repeated query parameters return `400 Bad Request`**: In Express, passing `?genre=fiction&genre=history` parses `req.query.genre` as an array instead of a string. Explicitly rejecting arrays protects string methods from runtime errors and makes invalid filter queries fail loudly with `400` instead of silently misbehaving.
5. **Explicit CORS origin instead of `*`**: Restricting CORS to `http://localhost:5173` (via `origin: 'http://localhost:5173'`) ensures only the intended frontend origin is allowed by browsers during development and mirrors production least-privilege practices.