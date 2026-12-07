import mongoose from 'mongoose';
import { toJSONOptions } from './toJSON.js';

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Author',
      required: true,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    genre: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ['want-to-read', 'reading', 'finished'],
      default: 'want-to-read',
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      default: null,
    },
    tags: {
      type: [String],
      default: [],
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
    toJSON: toJSONOptions,
  }
);

bookSchema.index({ owner: 1, title: 1, author: 1 }, { unique: true });

export const Book = mongoose.model('Book', bookSchema);