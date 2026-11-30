import mongoose from "mongoose";

const BOOK_STATUSES = ["want-to-read", "reading", "finished"];
const maxYear = new Date().getFullYear() + 1;

function normalizeTags(rawTags) {
  if (!Array.isArray(rawTags)) return rawTags;
  const cleaned = rawTags
    .map((tag) => (typeof tag === "string" ? tag.trim().toLowerCase() : ""))
    .filter(Boolean);
  return [...new Set(cleaned)];
}

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Book title is required"],
      trim: true,
      minlength: [1, "Book title cannot be empty"],
      maxlength: [200, "Book title cannot exceed 200 characters"]
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Author",
      required: [true, "Author is required"]
    },
    status: {
      type: String,
      enum: {
        values: BOOK_STATUSES,
        message: `Status must be one of: ${BOOK_STATUSES.join(", ")}`
      },
      default: "want-to-read"
    },
    rating: {
      type: Number,
      default: null,
      validate: [
        {
          validator(value) {
            if (value === null || value === undefined) return true;
            return Number.isInteger(value) && value >= 1 && value <= 5;
          },
          message: "Rating must be an integer between 1 and 5"
        },
        {
          validator(value) {
            if (value === null || value === undefined) return true;
            return this.status === "finished";
          },
          message: "Rating is only allowed when status is 'finished'"
        }
      ]
    },
    pages: {
      type: Number,
      default: null,
      validate: {
        validator(value) {
          if (value === null || value === undefined) return true;
          return Number.isInteger(value) && value >= 1 && value <= 10000;
        },
        message: "Pages must be an integer between 1 and 10000"
      }
    },
    year: {
      type: Number,
      default: null,
      validate: {
        validator(value) {
          if (value === null || value === undefined) return true;
          return Number.isInteger(value) && value >= 1000 && value <= maxYear;
        },
        message: `Publication year must be an integer between 1000 and ${maxYear}`
      }
    },
    tags: {
      type: [String],
      default: [],
      set: normalizeTags,
      validate: [
        {
          validator(arr) {
            return Array.isArray(arr) && arr.length <= 10;
          },
          message: "A book can have at most 10 tags"
        },
        {
          validator(arr) {
            return Array.isArray(arr) && arr.every((t) => typeof t === "string" && t.length <= 30);
          },
          message: "Each tag must be at most 30 characters"
        }
      ]
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [1000, "Notes cannot exceed 1000 characters"],
      default: ""
    }
  },
  {
    timestamps: true
  }
);

bookSchema.index({ title: 1, author: 1 }, { unique: true });

function transformDocument(_doc, ret) {
  ret.id = ret._id.toString();
  delete ret._id;
  delete ret.__v;
  return ret;
}

bookSchema.set("toJSON", { transform: transformDocument });
bookSchema.set("toObject", { transform: transformDocument });

export const Book = mongoose.model("Book", bookSchema);