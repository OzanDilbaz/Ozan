import { Router } from "express";
import mongoose from "mongoose";
import { Author } from "../models/Author.js";
import { Book } from "../models/Book.js";
import { HttpError } from "../utils/errorTranslator.js";

const router = Router();

const ALLOWED_SORTS = {
  createdAt: { createdAt: 1 },
  "-createdAt": { createdAt: -1 },
  title: { title: 1 },
  "-title": { title: -1 },
  rating: { rating: 1, title: 1 },
  "-rating": { rating: -1, title: 1 },
  year: { year: 1, title: 1 },
  "-year": { year: -1, title: 1 }
};

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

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

export async function getBookStats(_req, res, next) {
  try {
    const [totalBooks, totalAuthors, statusAgg, ratingAgg, tagAgg] = await Promise.all([
      Book.countDocuments(),
      Author.countDocuments(),
      Book.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
      Book.aggregate([
        { $match: { rating: { $ne: null } } },
        { $group: { _id: null, averageRating: { $avg: "$rating" }, ratedCount: { $sum: 1 } } }
      ]),
      Book.aggregate([
        { $unwind: "$tags" },
        { $group: { _id: "$tags", count: { $sum: 1 } } },
        { $sort: { count: -1, _id: 1 } },
        { $limit: 10 },
        { $project: { _id: 0, tag: "$_id", count: 1 } }
      ])
    ]);

    const byStatus = {
      "want-to-read": 0,
      reading: 0,
      finished: 0
    };
    for (const row of statusAgg) {
      if (row._id in byStatus) {
        byStatus[row._id] = row.count;
      }
    }

    const ratingSummary = ratingAgg[0] || { averageRating: null, ratedCount: 0 };
    const averageRating =
      ratingSummary.averageRating === null
        ? null
        : Number(ratingSummary.averageRating.toFixed(2));

    return res.json({
      totalBooks,
      totalAuthors,
      byStatus,
      averageRating,
      ratedCount: ratingSummary.ratedCount,
      topTags: tagAgg
    });
  } catch (err) {
    return next(err);
  }
}

router.get("/stats", getBookStats);

router.get("/", async (req, res, next) => {
  try {
    const filter = {};
    const { status, author, tag, q, minRating, sort, page, limit } = req.query;

    if (status) {
      filter.status = status;
    }

    if (author) {
      if (!mongoose.isValidObjectId(author)) {
        throw new HttpError(400, "Invalid author filter", {
          author: "Author query parameter must be a valid ObjectId"
        });
      }
      filter.author = author;
    }

    if (tag) {
      filter.tags = String(tag).trim().toLowerCase();
    }

    if (q && String(q).trim()) {
      const pattern = new RegExp(escapeRegex(String(q).trim()), "i");
      filter.$or = [{ title: pattern }, { notes: pattern }];
    }

    if (minRating !== undefined && minRating !== "") {
      const parsedRating = Number(minRating);
      if (!Number.isFinite(parsedRating) || parsedRating < 1 || parsedRating > 5) {
        throw new HttpError(400, "Invalid minRating filter", {
          minRating: "minRating must be a number between 1 and 5"
        });
      }
      filter.rating = { $gte: parsedRating };
    }

    const sortSpec = ALLOWED_SORTS[sort] || ALLOWED_SORTS["-createdAt"];
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 6));
    const skip = (pageNum - 1) * limitNum;

    const [total, books] = await Promise.all([
      Book.countDocuments(filter),
      Book.find(filter).populate("author").sort(sortSpec).skip(skip).limit(limitNum)
    ]);

    res.set("X-Total-Count", String(total));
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