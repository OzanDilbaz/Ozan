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

router.put("/:id", async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      throw new HttpError(404, "Book not found");
    }

    const body = req.body ?? {};
    await ensureAuthorExists(body.author);

    book.title = body.title;
    book.author = body.author;
    book.status = body.status ?? "want-to-read";
    book.rating = parseOptionalNumber(body.rating);
    book.pages = parseOptionalNumber(body.pages);
    book.year = parseOptionalNumber(body.year);
    book.tags = Array.isArray(body.tags) ? body.tags : [];
    book.notes = body.notes ?? "";

    await book.save();
    await book.populate("author");
    return res.json(book);
  } catch (err) {
    return next(err);
  }
});

router.patch("/:id", async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      throw new HttpError(404, "Book not found");
    }

    const body = req.body ?? {};
    if ("author" in body) {
      await ensureAuthorExists(body.author);
      book.author = body.author;
    }
    if ("title" in body) book.title = body.title;
    if ("status" in body) book.status = body.status;
    if ("rating" in body) book.rating = parseOptionalNumber(body.rating);
    if ("pages" in body) book.pages = parseOptionalNumber(body.pages);
    if ("year" in body) book.year = parseOptionalNumber(body.year);
    if ("tags" in body) book.tags = Array.isArray(body.tags) ? body.tags : [];
    if ("notes" in body) book.notes = body.notes ?? "";

    await book.save();
    await book.populate("author");
    return res.json(book);
  } catch (err) {
    return next(err);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      throw new HttpError(404, "Book not found");
    }

    await book.deleteOne();
    return res.status(204).end();
  } catch (err) {
    return next(err);
  }
});

export default router;