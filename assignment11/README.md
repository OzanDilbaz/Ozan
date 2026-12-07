# Assignment 11 — Multi-User Reading List Application

A full-stack multi-user Reading List application built with Node.js, Express 5, MongoDB (Mongoose 8), bcrypt, JSON Web Tokens (JWT), React, React Router, and Vite.

## Features

- **Authentication:** User registration (`POST /api/auth/register`), login (`POST /api/auth/login`), and current-user lookup (`GET /api/me`).
- **Password Security:** Passwords hashed with `bcrypt` (cost factor 12), `passwordHash` excluded from queries by default (`select: false`) and stripped in `toJSON`, and timing-balanced login verification using a dummy hash.
- **Authorization & Ownership:**
  - Every `/api/books` and `/api/stats` endpoint requires a valid `HS256` Bearer JWT and scopes all reads, updates, deletes, and aggregations strictly to `req.user._id`.
  - Accessing another user's book returns `404 Not Found` to avoid leaking resource existence.
  - The `owner` field on books is always derived server-side from the verified JWT subject, ignoring any `owner` field sent in the request body.
  - Compound unique index `{ owner: 1, title: 1, author: 1 }` allows different users to track the same book while preventing duplicates within a single user's list.
- **Role-Based Access Control (RBAC):**
  - Self-registration always assigns `role: 'user'`.
  - Shared `/api/authors` records can be read and created by any authenticated user, while `PATCH` and `DELETE` require `role: 'admin'`.
  - Deleting an author who still has associated books returns `409 Conflict`.
- **Client Session & Routing:** React `AuthContext` persists `{ token, user }` in `localStorage`, attaches `Authorization: Bearer <token>` via a shared fetch wrapper (`client/src/api/request.js`), automatically clears expired/invalid sessions on `401`, protects `/books` and `/authors` with `ProtectedRoute`, and conditionally renders admin-only author controls.

---

## Setup and Running

### 1. Start MongoDB

Using Docker Compose:

```bash
docker compose up -d
```

Or ensure a local MongoDB instance is running on `127.0.0.1:27017`.

### 2. Configure Environment Variables

Copy the templates and set local values (`.env` files are gitignored):

- `server/.env` (from `server/.env.example`):
  - `PORT=3000`
  - `CLIENT_ORIGIN=http://localhost:5173`
  - `MONGODB_URI=mongodb://127.0.0.1:27017/reading_list`
  - `JWT_SECRET` (at least 32 characters)
  - `JWT_EXPIRES_IN=1h`
  - `SEED_PASSWORD`
  - `ADMIN_EMAIL` / `ADMIN_PASSWORD`
- `client/.env` (from `client/.env.example`):
  - `VITE_API_URL=http://localhost:3000`

Environment variables on the server are loaded natively with Node's `--env-file=.env` flag (no `dotenv` dependency).

### 3. Install Dependencies, Seed, and Start

```bash
cd server
npm install
npm run seed
npm run seed-admin
npm run dev
```

In a second terminal:

```bash
cd client
npm install
npm run dev
```

Seeded accounts:
- Regular users: `alice@example.com`, `bob@example.com`
- Administrator: `admin@example.com`

---

## API Verification (`curl --include` Evidence)

### 1. Register New User (`201 Created`, no `passwordHash`)

```http
HTTP/1.1 201 Created
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Content-Type: application/json; charset=utf-8
Content-Length: 155
ETag: W/"9b-1DhSyYEwdnN1Q/U6PeUWYpwqU+A"
Date: Mon, 07 Dec 2026 18:55:11 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"email":"newuser@example.com","role":"user","createdAt":"2026-12-07T18:55:11.033Z","updatedAt":"2026-12-07T18:55:11.033Z","id":"6b17010f2236e2ef380cfbf9"}
```

### 2. Register With `role: "admin"` in Body (Ignored, Created as `"user"`)

```http
HTTP/1.1 201 Created
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Content-Type: application/json; charset=utf-8
Content-Length: 154
ETag: W/"9a-V7oMr4eSlrODMYSnELuT+wIEve8"
Date: Mon, 07 Dec 2026 18:55:11 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"email":"sneaky@example.com","role":"user","createdAt":"2026-12-07T18:55:11.215Z","updatedAt":"2026-12-07T18:55:11.215Z","id":"6b17010f2236e2ef380cfbfb"}
```

### 3. Duplicate Email Registration (`409 Conflict`)

```http
HTTP/1.1 409 Conflict
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Content-Type: application/json; charset=utf-8
Content-Length: 53
ETag: W/"35-NOQPYJ3cv7c3StACFp1g1xDrMhw"
Date: Mon, 07 Dec 2026 18:55:11 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"An account with this email already exists"}
```

### 4. Invalid Email / Short Password Registration (`400 Bad Request`)

```http
HTTP/1.1 400 Bad Request
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Content-Type: application/json; charset=utf-8
Content-Length: 48
ETag: W/"30-6WwzUxd080djBN5MlFd18cZNwNE"
Date: Mon, 07 Dec 2026 18:55:11 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Please provide a valid email address"}
```

### 5. Successful Login (`200 OK`)

```http
HTTP/1.1 200 OK
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Content-Type: application/json; charset=utf-8
Content-Length: 364
ETag: W/"16c-ihjplKgXr5eS3E2zACJyuEGpmLk"
Date: Mon, 07 Dec 2026 18:55:11 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"token":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI2YjE3MDEwYjEwNTI3ZDE1NjQ3ZjdlNGYiLCJyb2xlIjoidXNlciIsImlhdCI6MTc5NjY2OTcxMSwiZXhwIjoxNzk2NjczMzExfQ.JX47-N9XlK74x7XWfAYZlAQ1KVuvTUMj0GIJ_txNsqo","user":{"email":"alice@example.com","role":"user","createdAt":"2026-12-07T18:55:07.322Z","updatedAt":"2026-12-07T18:55:07.322Z","id":"6b17010b10527d15647f7e4f"}}
```

### 6. Login With Wrong Password (`401 Unauthorized`)

```http
HTTP/1.1 401 Unauthorized
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
WWW-Authenticate: Bearer
Content-Type: application/json; charset=utf-8
Content-Length: 37
ETag: W/"25-3YG4LRpklFolV4uVOnUIRm2hZA0"
Date: Mon, 07 Dec 2026 18:55:11 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Invalid email or password"}
```

### 7. Login With Unknown Email (`401 Unauthorized` — Identical Response)

```http
HTTP/1.1 401 Unauthorized
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
WWW-Authenticate: Bearer
Content-Type: application/json; charset=utf-8
Content-Length: 37
ETag: W/"25-3YG4LRpklFolV4uVOnUIRm2hZA0"
Date: Mon, 07 Dec 2026 18:55:11 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Invalid email or password"}
```

### 8. `GET /api/me` With Valid Token (`200 OK`)

```http
HTTP/1.1 200 OK
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Content-Type: application/json; charset=utf-8
Content-Length: 153
ETag: W/"99-ugxDfzi5Wou496rPO0n0jXi075I"
Date: Mon, 07 Dec 2026 18:55:11 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"email":"alice@example.com","role":"user","createdAt":"2026-12-07T18:55:07.322Z","updatedAt":"2026-12-07T18:55:07.322Z","id":"6b17010b10527d15647f7e4f"}
```

### 9. `GET /api/me` Without Token (`401 Unauthorized`)

```http
HTTP/1.1 401 Unauthorized
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
WWW-Authenticate: Bearer
Content-Type: application/json; charset=utf-8
Content-Length: 35
ETag: W/"23-5acMW0iwqotvKDNixkkFKwa08HY"
Date: Mon, 07 Dec 2026 18:55:12 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Authentication required"}
```

### 10. `GET /api/me` With Tampered Payload (`401 Unauthorized`)

```http
HTTP/1.1 401 Unauthorized
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
WWW-Authenticate: Bearer
Content-Type: application/json; charset=utf-8
Content-Length: 35
ETag: W/"23-5acMW0iwqotvKDNixkkFKwa08HY"
Date: Mon, 07 Dec 2026 18:55:12 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Authentication required"}
```

### 11. `GET /api/me` With Expired Token (`401 Unauthorized`)

```http
HTTP/1.1 401 Unauthorized
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
WWW-Authenticate: Bearer
Content-Type: application/json; charset=utf-8
Content-Length: 35
ETag: W/"23-5acMW0iwqotvKDNixkkFKwa08HY"
Date: Mon, 07 Dec 2026 18:55:12 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Authentication required"}
```

### 12. Accessing Another User's Book (`404 Not Found`)

```http
HTTP/1.1 404 Not Found
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Content-Type: application/json; charset=utf-8
Content-Length: 26
ETag: W/"1a-9K7Ys+5Z9m3qczPTmMk82VGBL7g"
Date: Mon, 07 Dec 2026 18:55:12 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Book not found"}
```

### 13. Creating Book With Another User's `owner` in Body (Ignored; Assigned to Alice `6b17010b10527d15647f7e4f`)

```http
HTTP/1.1 201 Created
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Content-Type: application/json; charset=utf-8
Content-Length: 361
ETag: W/"169-GZ5lgfl60r9KxcYlXbjPTpViegc"
Date: Mon, 07 Dec 2026 18:55:12 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"title":"Brave New World","author":{"name":"George Orwell","country":"United Kingdom","birthYear":1903,"id":"6b17010b10527d15647f7e55"},"owner":"6b17010b10527d15647f7e4f","genre":"Dystopian","status":"want-to-read","rating":null,"tags":[],"notes":"","createdAt":"2026-12-07T18:55:12.103Z","updatedAt":"2026-12-07T18:55:12.103Z","id":"6b1701102236e2ef380cfc07"}
```

### 14. Deleting Author as Regular User (`403 Forbidden`)

```http
HTTP/1.1 403 Forbidden
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Content-Type: application/json; charset=utf-8
Content-Length: 61
ETag: W/"3d-dDbf/B1Eo7LPZXyXNfiJvG4gFOA"
Date: Mon, 07 Dec 2026 18:55:12 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"You do not have permission to perform this action"}
```

### 15. Deleting Author With No Books as Admin (`204 No Content`)

```http
HTTP/1.1 204 No Content
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Date: Mon, 07 Dec 2026 18:55:12 GMT
Connection: keep-alive
Keep-Alive: timeout=5
```

### 16. Deleting Author Who Still Has Books as Admin (`409 Conflict`)

```http
HTTP/1.1 409 Conflict
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Content-Type: application/json; charset=utf-8
Content-Length: 55
ETag: W/"37-D353Pe7P6Ls2vHxJ8x42via4/yc"
Date: Mon, 07 Dec 2026 18:55:12 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Cannot delete an author who still has books"}
```

### 17. Per-User Stats — Alice (`200 OK`)

```http
HTTP/1.1 200 OK
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Content-Type: application/json; charset=utf-8
Content-Length: 164
ETag: W/"a4-MA04gCqXEpFQxnYGEsjeNg3XpME"
Date: Mon, 07 Dec 2026 18:55:12 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"totalBooks":5,"byStatus":{"want-to-read":2,"reading":1,"finished":2},"byGenre":{"Dystopian":3,"Fiction":1,"Science Fiction":1},"ratedCount":2,"averageRating":4.5}
```

### 18. Per-User Stats — Bob (`200 OK`)

```http
HTTP/1.1 200 OK
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Content-Type: application/json; charset=utf-8
Content-Length: 176
ETag: W/"b0-H4Q9juECNMfXPDi7Htejew6bato"
Date: Mon, 07 Dec 2026 18:55:12 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"totalBooks":4,"byStatus":{"want-to-read":1,"reading":1,"finished":2},"byGenre":{"Dystopian":1,"Fantasy":1,"Science Fiction":1,"Fiction":1},"ratedCount":2,"averageRating":4.5}
```

---

## MongoDB Verification (`mongosh`)

### `db.users.findOne()`

```js
{
  _id: ObjectId('6b17010b10527d15647f7e4f'),
  email: 'alice@example.com',
  passwordHash: '$2b$12$5K/wjvsfM2agywVolQfOTetG1Wp8Q1GmxScVbB4LWgdRyyU25fh6y',
  role: 'user',
  createdAt: ISODate('2026-12-07T18:55:07.322Z'),
  updatedAt: ISODate('2026-12-07T18:55:07.322Z'),
  __v: 0
}
```

### `db.books.findOne()`

```js
{
  _id: ObjectId('6b17010b10527d15647f7e5f'),
  title: '1984',
  author: ObjectId('6b17010b10527d15647f7e55'),
  owner: ObjectId('6b17010b10527d15647f7e4f'),
  genre: 'Dystopian',
  status: 'finished',
  rating: 5,
  tags: [ 'classic', 'political' ],
  notes: 'Finished in one weekend',
  createdAt: ISODate('2026-12-07T18:55:07.329Z'),
  updatedAt: ISODate('2026-12-07T18:55:07.329Z'),
  __v: 0
}
```

---

## CORS Preflight Observation

In Chrome DevTools (Network tab, with `Disable cache` checked while logged in at `http://localhost:5173/books`), loading the Books page sends cross-origin requests from `http://localhost:5173` to `http://localhost:3000`. Because every authenticated API call includes a non-safelisted `Authorization: Bearer <token>` header, the browser automatically sends a CORS preflight `OPTIONS /api/books` request before the `GET /api/books` fetch. The Express `cors` middleware (configured with `origin: http://localhost:5173` and `allowedHeaders: ['Content-Type', 'Authorization']`) responds with `204 No Content` (`Type: preflight`, `0.0 kB`, `2 ms`), permitting the subsequent `GET /api/books` request to execute.

---

## Benchmarks & Security Reasoning

### 1. Bcrypt Cost Factor Measurement (Cost 10 vs Cost 14)

Measured on this machine using `bcrypt.hash("TestPassword123!", cost)`:

- **Cost 10:** `45 ms`
- **Cost 14:** `654 ms`

Increasing the cost factor by 4 multiplies the iteration count by $2^4 = 16$, and the measured slowdown (`654 / 45 ≈ 14.5x`) closely matches that exponential scaling. Cost **12** (~165–175 ms per hash/compare on this machine) provides a practical balance: fast enough that interactive logins feel responsive, yet slow enough to dramatically reduce offline brute-force throughput if the `users` collection is ever exposed. Unlike fast general-purpose hashes (e.g., SHA-256), bcrypt is intentionally slow and embeds a unique per-password random salt in the hash string (`$2b$12$...`), defending against rainbow tables and parallel GPU cracking. Registration also enforces the 72-byte UTF-8 maximum so bcrypt never silently truncates long passwords.

### 2. Timing-Balanced Login & Account Enumeration Defense

Measured total response times across 3 runs of `POST /api/auth/login`:

```text
wrong_pass_1:    0.173816s   |   unknown_email_1: 0.172954s
wrong_pass_2:    0.162554s   |   unknown_email_2: 0.163134s
wrong_pass_3:    0.163526s   |   unknown_email_3: 0.169393s
```

Both cases return the exact same `401 Unauthorized` status, `WWW-Authenticate: Bearer` header, and `{"error":"Invalid email or password"}` body, and take virtually identical wall-clock time (~163–174 ms). Because the login handler runs `bcrypt.compare` against a startup-generated dummy bcrypt hash when no user matches the email, an attacker cannot distinguish registered emails from unregistered ones via either response text or timing differences.

### 3. JWT Verification, Tampering, and Role Enforcement

- **Algorithm pinning:** `jwt.verify` explicitly passes `{ algorithms: ['HS256'] }` so forged tokens declaring `alg: "none"` or another algorithm are rejected.
- **Tampering resistance:** Modifying the Base64URL payload (such as changing `role` from `"user"` to `"admin"`) invalidates the HMAC-SHA256 signature computed with `JWT_SECRET`, resulting in `401 Unauthorized`.
- **Fresh user lookup:** `requireAuth` loads the user from MongoDB by `payload.sub` on each request, ensuring deleted accounts lose access immediately and role changes take effect without waiting for token expiry.
- **Server-side authority:** Role assignment during registration is hardcoded to `'user'`, and `owner` on book writes is always set from `req.user._id`. Client-side UI hiding of admin buttons on the Authors page is purely a convenience; actual enforcement happens in `requireRole('admin')` on the server.
- **404 vs 403 on books:** Returning `404 Not Found` when a user requests another user's book ID prevents probing which ObjectIds exist in other users' collections.

### 4. Client Token Storage Trade-Offs (`localStorage`)

Storing `{ token, user }` in `localStorage` keeps the session intact across page refreshes and avoids CSRF attacks because browsers never attach `Authorization` headers automatically on cross-site requests. The main trade-off is exposure to XSS: any malicious script running on the origin could read `localStorage`. In production, mitigation includes strict output escaping (React default), a strong Content Security Policy, short-lived access tokens, or moving to `HttpOnly`, `Secure`, `SameSite` cookies paired with CSRF protection.