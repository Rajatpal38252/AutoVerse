import mongoose from 'mongoose';
import { slugify } from '../utils/apiHelpers.js';

const brandSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Brand name is required'],
      unique: true,
      trim: true,
      maxlength: [60, 'Brand name cannot exceed 60 characters'],
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
    },
    logo: {
      type: String,
      default: '',
      trim: true,
    },
    country: {
      type: String,
      required: [true, 'Country of origin is required'],
      trim: true,
      maxlength: [60, 'Country name cannot exceed 60 characters'],
    },
    foundedYear: {
      type: Number,
      min: 1850,
      max: new Date().getFullYear() + 1,
    },
    description: {
      type: String,
      required: [true, 'Brand description is required'],
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    website: {
      type: String,
      default: '',
      trim: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

brandSchema.pre('validate', function generateSlug(next) {
  if (this.isModified('name') && !this.slug) {
    this.slug = slugify(this.name);
  } else if (this.slug) {
    this.slug = slugify(this.slug);
  }
  next();
});

brandSchema.index({ country: 1 });

export const Brand = mongoose.models.Brand || mongoose.model('Brand', brandSchema);
