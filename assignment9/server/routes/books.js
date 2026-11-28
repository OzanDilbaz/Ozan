import { Router } from "express";
import mongoose from "mongoose";
import { Author } from "../models/Author.js";
import { Book } from "../models/Book.js";
import { HttpError } from "../utils/errorTranslator.js";

const router = Router();

function parseOptionalNumber(val) {
  if (val === undefined || val === null || val === "") return null;
  const num = Number(val);
  return Number.isNaN(num) ? val : num;
}

async function ensureAuthorExists(authorId) {
  if (!authorId) {
    throw new HttpError(400, "Validation failed", { author: "Author is required" });
  }
  if (!mongoose.isValidObjectId(authorId)) {
    throw new HttpError(400, "Invalid author format", { author: "Author must be a valid ObjectId" });
  }
  const exists = await Author.exists({ _id: authorId });
  if (!exists) {
    throw new HttpError(400, "Referenced author does not exist", {
      author: `No author found with id '${authorId}'`
    });
  }
}

router.get("/", async (_req, res, next) => {
  try {
    const books = await Book.find().populate("author").sort({ createdAt: -1 });
    return res.json(books);
  } catch (err) {
    return next(err);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id).populate("author");
    if (!book) {
      throw new HttpError(404, "Book not found");
    }
    return res.json(book);
  } catch (err) {
    return next(err);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const body = req.body ?? {};
    await ensureAuthorExists(body.author);

    const book = new Book({
      title: body.title,
      author: body.author,
      status: body.status ?? "want-to-read",
      rating: parseOptionalNumber(body.rating),
      pages: parseOptionalNumber(body.pages),
      year: parseOptionalNumber(body.year),
      tags: Array.isArray(body.tags) ? body.tags : [],
      notes: body.notes ?? ""
    });

    await book.save();
    await book.populate("author");

    res.set("Location", `/api/books/${book.id}`);
    return res.status(201).json(book);
  } catch (err) {
    return next(err);
  }
});

export default router;