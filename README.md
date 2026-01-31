# URL Shortener (Node.js + Express + MongoDB)

A beginner-friendly URL shortener:

- Paste a long URL → get a short URL
- Visit the short URL → redirects to the original URL
- Optional: choose your own short code (custom alias)

## Tech Stack

- **Backend**: Node.js, Express, MongoDB, Mongoose, CORS
- **Frontend**: HTML, CSS, Vanilla JavaScript

## Project Structure

```
url-shortener/
├── server.js
├── models/
│   └── Url.js
├── routes/
│   └── urlRoutes.js
├── public/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── package.json
└── README.md
```

## Prerequisites

- **Node.js** installed
- **MongoDB** running (local or cloud)

## Setup & Run

### 1) Install dependencies

```bash
npm install
```

### 2) Configure MongoDB (optional)

By default, the app connects to:

- `mongodb://127.0.0.1:27017/urlshortener`

To use MongoDB Atlas (or a different local DB), set `MONGO_URI`:

```bash
export MONGO_URI="your-mongodb-connection-string"
```

### 3) Start the server

```bash
node server.js
```

Open the app:

- `http://localhost:4000`

## How It Works (Backend)

- **POST `/shorten`**
  - Validates input
  - Automatically prepends `https://` if protocol is missing
  - Saves `{ longUrl, shortCode, createdAt }` in MongoDB
  - Returns the generated short URL

- **GET `/:shortCode`**
  - Looks up the `shortCode` in MongoDB
  - Redirects to `longUrl` using `res.redirect()`
  - Returns `404` if the code does not exist

## API Reference

### POST `/shorten`

Create a short URL.

**Request body**

```json
{
  "longUrl": "example.com/some/long/path",
  "customCode": "myAlias123"
}
```

- `longUrl` (**required**): The original URL (protocol is optional).
- `customCode` (**optional**): Your own short code.
  - Must be **3–20 characters**
  - Only **letters and numbers**: `A-Z`, `a-z`, `0-9`
  - Must be **unique**

**Success response**

```json
{
  "shortUrl": "http://localhost:3000/myAlias123",
  "shortCode": "myAlias123",
  "longUrl": "https://example.com/some/long/path"
}
```

**Common errors**

- `400` invalid/missing URL
- `409` custom short code already taken
- `500` server error

**cURL example**

```bash
curl -X POST http://localhost:3000/shorten \
  -H "Content-Type: application/json" \
  -d '{"longUrl":"example.com","customCode":"myAlias123"}'
```

### GET `/:shortCode`

Redirects to the original long URL.

Example:

- Visit `http://localhost:3000/myAlias123`

## Notes / Tips

- If you provide a `customCode`, the backend will **use it** (if available).
- If you don’t provide a `customCode`, the backend generates a **random 6-character** alphanumeric code.
- If the same `longUrl` is submitted again **without** a `customCode`, the API returns the existing short URL (avoids duplicates).

## Troubleshooting

- **Server says MongoDB connection error**
  - Make sure MongoDB is running locally, or set `MONGO_URI` to a valid connection string.

- **Port 3000 already in use**
  - Stop the existing process, or run the server with a different port:

```bash
export PORT=4000
node server.js
```

