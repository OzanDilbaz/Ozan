import mongoose from 'mongoose';
import { toJSONOptions } from './toJSON.js';

const authorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      unique: true,
    },
    country: {
      type: String,
      trim: true,
      default: '',
    },
    birthYear: {
      type: Number,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: toJSONOptions,
  }
);

export const Author = mongoose.model('Author', authorSchema);