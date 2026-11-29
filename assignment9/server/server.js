import "dotenv/config";
import express from "express";
import cors from "cors";
import { connectDB } from "./config/db.js";
import authorsRouter from "./routes/authors.js";
import booksRouter, { getBookStats } from "./routes/books.js";
import { notFoundHandler, errorHandler } from "./middleware/errorHandler.js";

const PORT = Number(process.env.PORT) || 3000;
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/readinglist";
const CORS_ORIGIN = process.env.CORS_ORIGIN || "http://localhost:5173";

const app = express();

app.use(
  cors({
    origin: CORS_ORIGIN,
    exposedHeaders: ["X-Total-Count", "Location"]
  })
);
app.use(express.json());

app.get("/api/health", (_req, res) => {
  return res.json({ status: "ok" });
});

app.get("/api/stats", getBookStats);
app.use("/api/authors", authorsRouter);
app.use("/api/books", booksRouter);

app.use(notFoundHandler);
app.use(errorHandler);

async function startServer() {
  try {
    await connectDB(MONGODB_URI);
    app.listen(PORT, () => {
      console.log(`Server listening on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("Failed to start server:", err.message);
    process.exit(1);
  }
}

startServer();