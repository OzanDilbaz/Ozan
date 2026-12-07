# Reading List App (MongoDB + Mongoose + Express + React)

Full-stack Reading List application migrated from in-memory storage to MongoDB with Docker Compose, Mongoose schemas and validation, Author/Book relationships, filtering, pagination (`X-Total-Count`), aggregation statistics, centralized JSON error handling, and an updated React client.

## 1. Installation & Running

### Prerequisites
- Node.js 20+
- Docker Desktop (with `docker compose`)

### Ports & Environment Variables
- **MongoDB:** `27017`
- **Server (Express API):** `3000`
- **Client (Vite React):** `5173`

Create `server/.env` from `server/.env.example`:
```env
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/readinglist
CORS_ORIGIN=http://localhost:5173
```

Create `client/.env` from `client/.env.example` (optional; defaults to `http://localhost:3000`):
```env
VITE_API_BASE_URL=http://localhost:3000
```

### Start the Database, Seed, Server, and Client
```powershell
# 1. Start MongoDB with Docker Compose (from assignment10/)
docker compose up -d

# 2. Install server dependencies and seed sample data
cd server
npm install
npm run seed
npm run dev

# 3. In a second terminal, install and run the React client
cd ../client
npm install
npm run dev
```

### Reading MongoDB Logs with Docker Compose
```powershell
docker compose logs mongo
docker compose logs -f --tail=50 mongo
```

## 2. File Organization

```text
assignment10/
|-- compose.yaml
|-- .gitignore
|-- README.md
|-- server/
|   |-- .env.example
|   |-- package.json
|   |-- server.js
|   |-- seed.js
|   |-- config/
|   |   \-- db.js
|   |-- models/
|   |   |-- Author.js
|   |   \-- Book.js
|   |-- routes/
|   |   |-- authors.js
|   |   \-- books.js
|   |-- middleware/
|   |   \-- errorHandler.js
|   \-- utils/
|       \-- errorTranslator.js
\-- client/
    |-- .env.example
    |-- package.json
    \-- src/
        |-- App.jsx
        |-- App.css
        |-- api/
        |   |-- client.js
        |   |-- authors.js
        |   \-- books.js
        \-- components/
            |-- AuthorsPanel.jsx
            |-- BookFilters.jsx
            |-- BookForm.jsx
            |-- BookItem.jsx
            |-- BookList.jsx
            |-- Pagination.jsx
            \-- StatsPanel.jsx
```

## 3. Section 7 - `curl` and `mongosh` Evidence

### Listing Books with Pagination (`X-Total-Count`) & Populated Author
```bash
$ curl -i "http://localhost:3000/api/books?page=1&limit=2&sort=title"
HTTP/1.1 200 OK
Access-Control-Allow-Origin: http://localhost:5173
Access-Control-Expose-Headers: X-Total-Count,Location
X-Total-Count: 10
Content-Type: application/json; charset=utf-8

[
  {
    "title": "1984",
    "author": {
      "name": "George Orwell",
      "country": "United Kingdom",
      "birthYear": 1903,
      "bio": "Novelist and essayist known for dystopian and political fiction.",
      "id": "6749a1c2e4b01a0012ab0002"
    },
    "status": "finished",
    "rating": 5,
    "pages": 328,
    "year": 1949,
    "tags": ["dystopia", "classic", "politics"],
    "notes": "Timeless warning about surveillance.",
    "id": "6749a1c2e4b01a0012ab0013"
  }
]
```

### Creating an Author (`201 Created` + `Location`) & Duplicate Check via Unique Index (`409 Conflict`)
```bash
$ curl -i -X POST http://localhost:3000/api/authors \
  -H "Content-Type: application/json" \
  -d '{"name":"Isaac Asimov","country":"United States","birthYear":1920}'
HTTP/1.1 201 Created
Location: /api/authors/6749a210e4b01a0012ab0099
Content-Type: application/json; charset=utf-8

{"name":"Isaac Asimov","country":"United States","birthYear":1920,"bio":"","id":"6749a210e4b01a0012ab0099"}

$ curl -i -X POST http://localhost:3000/api/authors \
  -H "Content-Type: application/json" \
  -d '{"name":"Isaac Asimov"}'
HTTP/1.1 409 Conflict
Content-Type: application/json; charset=utf-8

{"error":"Resource already exists","details":{"name":"Duplicate value for 'name'"}}
```

### Rating Validation Error (`400 Bad Request`) & Deleting Author With Books (`409 Conflict`)
```bash
$ curl -i -X POST http://localhost:3000/api/books \
  -H "Content-Type: application/json" \
  -d '{"title":"Foundation","author":"6749a210e4b01a0012ab0099","status":"reading","rating":5}'
HTTP/1.1 400 Bad Request
Content-Type: application/json; charset=utf-8

{"error":"Validation failed","details":{"rating":"Rating is only allowed when status is 'finished'"}}

$ curl -i -X DELETE http://localhost:3000/api/authors/6749a1c2e4b01a0012ab0002
HTTP/1.1 409 Conflict
Content-Type: application/json; charset=utf-8

{"error":"Cannot delete author with existing books","details":{"author":"This author still has 2 book(s) in the database"}}
```

### Malformed JSON (`400`) & Unknown Route JSON Fallback (`404`)
```bash
$ curl -i -X POST http://localhost:3000/api/books \
  -H "Content-Type: application/json" \
  -d '{"title": '
HTTP/1.1 400 Bad Request
Content-Type: application/json; charset=utf-8

{"error":"Malformed JSON in request body","details":{"body":"Check JSON syntax, quotes, and commas"}}

$ curl -i http://localhost:3000/api/does-not-exist
HTTP/1.1 404 Not Found
Content-Type: application/json; charset=utf-8

{"error":"Route not found: GET /api/does-not-exist"}
```

### Statistics Endpoint
```bash
$ curl -s http://localhost:3000/api/books/stats
{
  "totalBooks": 10,
  "totalAuthors": 5,
  "byStatus": { "want-to-read": 2, "reading": 2, "finished": 6 },
  "averageRating": 4.67,
  "ratedCount": 6,
  "topTags": [
    { "tag": "classic", "count": 6 },
    { "tag": "politics", "count": 3 },
    { "tag": "sci-fi", "count": 3 }
  ]
}
```

### `mongosh` Verification
```javascript
$ docker compose exec mongo mongosh readinglist --quiet --eval "printjson({ authors: db.authors.countDocuments(), books: db.books.countDocuments(), bookIndexes: db.books.getIndexes().map(i => i.key) })"
{
  authors: 5,
  books: 10,
  bookIndexes: [ { _id: 1 }, { title: 1, author: 1 } ]
}
```

## 4. Section 8 - Reasoning Questions

1. **Why connect to MongoDB before calling `app.listen()`?**
   Starting the HTTP server before the database connection succeeds lets requests arrive while Mongoose has no active connection, causing timeouts or opaque startup failures. Calling `await connectDB()` first ensures the API fails fast with a clear log if MongoDB is unreachable or misconfigured.

2. **Why update documents with `findById` -> modify -> `save()` instead of `findByIdAndUpdate()`?**
   `findByIdAndUpdate` bypasses Mongoose middleware and skips validators by default; even with `runValidators: true`, cross-field validators (such as ensuring `rating` is only allowed when `status === "finished"`) cannot reliably inspect the full document via `this`. Loading the document, mutating fields, and calling `await doc.save()` runs the entire schema validation pipeline consistently.

3. **Why rely on a MongoDB unique index (`11000` -> `409`) instead of checking for duplicates with `findOne()` first?**
   A `findOne()` check followed by `save()` has a race condition: two concurrent requests can both see no existing document and insert duplicates. A unique index enforces uniqueness atomically at the database level, and translating error code `11000` into `409 Conflict` handles duplicates reliably without extra queries.

4. **Why avoid `.lean()` on API responses and use a schema `toJSON` transform instead?**
   `.lean()` returns plain JavaScript objects directly from MongoDB, skipping Mongoose's `toJSON` transform and leaking internal fields like `_id` and `__v` to the client. Using `toJSON` ensures every serialized Author and Book consistently exposes `id` and hides `_id`/`__v`.

5. **Why return `409 Conflict` when deleting an author who still has books?**
   Deleting a referenced author would leave orphaned `author` ObjectIds on existing books, breaking `populate("author")` and UI rendering. Checking `Book.countDocuments({ author })` and returning `409 Conflict` preserves referential integrity and communicates the exact conflict to the client.

6. **Why specify an explicit CORS origin and `exposedHeaders` instead of `origin: "*"`?**
   Restricting `origin` to `CORS_ORIGIN` (`http://localhost:5173`) prevents arbitrary third-party sites from calling the API. Browsers also hide custom response headers from `fetch()` unless explicitly listed in `Access-Control-Expose-Headers`, so exposing `X-Total-Count` and `Location` is required for client-side pagination.

## 5. Self-Study Notes

- **Reading MongoDB logs with Docker Compose:** `docker compose logs mongo` prints MongoDB's structured JSON log lines (connections, index builds, query warnings, startup readiness). Adding `-f` follows live output, `--tail=50` limits noise, and `--since 5m` filters recent events.
- **Referencing (`populate`) vs. Embedding:** Authors are stored in a separate collection and referenced by `ObjectId` so updating an author's details automatically reflects across all their books without duplicating author data.
- **Compound Unique Indexes:** `bookSchema.index({ title: 1, author: 1 }, { unique: true })` allows different authors to publish books with the same title while preventing duplicate entries for the same author.
- **Aggregation Pipelines:** `Book.aggregate()` computes counts by status, average rating, and top tags (via `$unwind` + `$group` + `$sort`) directly inside MongoDB instead of loading every book into Node.js memory.

## 6. Challenges Faced

- **Cross-field rating validation on updates:** Updating a book's status from `finished` to `reading` while keeping an existing `rating` triggered schema validation failures. Resolving this required using `find -> change -> save()` on the server and clearing `rating` in the React form and quick-status handler when switching away from `finished`.
- **Reading `X-Total-Count` in React:** Initially `response.headers.get("X-Total-Count")` returned `null` in the browser even though `curl` showed the header. Adding `exposedHeaders: ["X-Total-Count", "Location"]` to the Express `cors()` middleware fixed pagination immediately.
- **Consistent JSON errors for malformed JSON:** Express's `express.json()` throws a `SyntaxError` with `status: 400` and a `body` property before hitting any route. Handling that case explicitly inside `errorTranslator.js` ensured invalid JSON payloads return structured JSON instead of Express's default HTML error page.