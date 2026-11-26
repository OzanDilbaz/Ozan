import mongoose from "mongoose";

const currentYear = new Date().getFullYear();

const authorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Author name is required"],
      trim: true,
      minlength: [2, "Author name must be at least 2 characters"],
      maxlength: [100, "Author name cannot exceed 100 characters"],
      unique: true
    },
    country: {
      type: String,
      trim: true,
      maxlength: [80, "Country cannot exceed 80 characters"],
      default: ""
    },
    birthYear: {
      type: Number,
      default: null,
      validate: {
        validator(value) {
          if (value === null || value === undefined) return true;
          return Number.isInteger(value) && value >= 1000 && value <= currentYear;
        },
        message: `Birth year must be an integer between 1000 and ${currentYear}`
      }
    },
    bio: {
      type: String,
      trim: true,
      maxlength: [500, "Bio cannot exceed 500 characters"],
      default: ""
    }
  },
  {
    timestamps: true
  }
);

function transformDocument(_doc, ret) {
  ret.id = ret._id.toString();
  delete ret._id;
  delete ret.__v;
  return ret;
}

authorSchema.set("toJSON", { transform: transformDocument });
authorSchema.set("toObject", { transform: transformDocument });

export const Author = mongoose.model("Author", authorSchema);