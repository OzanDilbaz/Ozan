import { Router } from "express";
import { Author } from "../models/Author.js";
import { Book } from "../models/Book.js";
import { HttpError } from "../utils/errorTranslator.js";

const router = Router();

router.get("/", async (_req, res, next) => {
  try {
    const authors = await Author.find().sort({ name: 1 });
    return res.json(authors);
  } catch (err) {
    return next(err);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const author = await Author.findById(req.params.id);
    if (!author) {
      throw new HttpError(404, "Author not found");
    }
    return res.json(author);
  } catch (err) {
    return next(err);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const { name, country, birthYear, bio } = req.body ?? {};
    const author = new Author({
      name,
      country: country ?? "",
      birthYear: birthYear === "" || birthYear === undefined ? null : Number(birthYear),
      bio: bio ?? ""
    });

    await author.save();
    res.set("Location", `/api/authors/${author.id}`);
    return res.status(201).json(author);
  } catch (err) {
    return next(err);
  }
});

router.put("/:id", async (req, res, next) => {
  try {
    const author = await Author.findById(req.params.id);
    if (!author) {
      throw new HttpError(404, "Author not found");
    }

    const { name, country, birthYear, bio } = req.body ?? {};
    author.name = name;
    author.country = country ?? "";
    author.birthYear = birthYear === "" || birthYear === undefined ? null : Number(birthYear);
    author.bio = bio ?? "";

    await author.save();
    return res.json(author);
  } catch (err) {
    return next(err);
  }
});

router.patch("/:id", async (req, res, next) => {
  try {
    const author = await Author.findById(req.params.id);
    if (!author) {
      throw new HttpError(404, "Author not found");
    }

    const body = req.body ?? {};
    if ("name" in body) author.name = body.name;
    if ("country" in body) author.country = body.country ?? "";
    if ("birthYear" in body) {
      author.birthYear = body.birthYear === "" || body.birthYear === null ? null : Number(body.birthYear);
    }
    if ("bio" in body) author.bio = body.bio ?? "";

    await author.save();
    return res.json(author);
  } catch (err) {
    return next(err);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const author = await Author.findById(req.params.id);
    if (!author) {
      throw new HttpError(404, "Author not found");
    }

    const bookCount = await Book.countDocuments({ author: author._id });
    if (bookCount > 0) {
      throw new HttpError(409, "Cannot delete author with existing books", {
        author: `This author still has ${bookCount} book(s) in the database`
      });
    }

    await author.deleteOne();
    return res.status(204).end();
  } catch (err) {
    return next(err);
  }
});

export default router;