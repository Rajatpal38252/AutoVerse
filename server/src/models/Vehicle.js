import mongoose from 'mongoose';
import { slugify } from '../utils/apiHelpers.js';

export const BODY_TYPES = ['Sedan', 'SUV', 'Hatchback', 'Sports', 'Coupe', 'MUV', 'Crossover'];
export const FUEL_TYPES = ['Petrol', 'Diesel', 'Electric', 'Hybrid', 'CNG'];
export const TRANSMISSIONS = ['Manual', 'Automatic', 'DCT', 'CVT', 'AMT', 'Single-Speed'];

const specificationsSchema = new mongoose.Schema(
  {
    engineType: { type: String, default: 'N/A', trim: true },
    displacementCc: { type: Number, default: null, min: 0 },
    horsepower: { type: Number, required: true, min: 1 },
    torqueNm: { type: Number, required: true, min: 1 },
    transmission: { type: String, enum: TRANSMISSIONS, required: true },
    drivetrain: { type: String, enum: ['FWD', 'RWD', 'AWD', '4WD'], default: 'FWD' },
    topSpeedKmph: { type: Number, default: null, min: 0 },
    accelerationSec: { type: Number, default: null, min: 0 }, // 0-100 km/h
    mileageKmpl: { type: Number, default: null, min: 0 }, // ICE/Hybrid
    electricRangeKm: { type: Number, default: null, min: 0 }, // EV/PHEV
    batteryCapacityKwh: { type: Number, default: null, min: 0 }, // EV/PHEV
    seatingCapacity: { type: Number, required: true, min: 2, max: 9 },
    bootSpaceLiters: { type: Number, default: null, min: 0 },
    safetyRating: { type: Number, default: null, min: 0, max: 5 },
  },
  { _id: false }
);

const vehicleSchema = new mongoose.Schema(
  {
    brandId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Brand',
      required: [true, 'Brand is required'],
      index: true,
    },
    model: {
      type: String,
      required: [true, 'Model name is required'],
      trim: true,
      maxlength: [80, 'Model name cannot exceed 80 characters'],
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
    },
    variant: {
      type: String,
      required: [true, 'Variant is required'],
      trim: true,
      maxlength: [80, 'Variant cannot exceed 80 characters'],
    },
    year: {
      type: Number,
      required: [true, 'Model year is required'],
      min: 1990,
      max: new Date().getFullYear() + 2,
    },
    price: {
      type: Number, // INR
      required: [true, 'Price in INR is required'],
      min: [100000, 'Price must be at least 100000 INR'],
    },
    priceNote: {
      type: String,
      default: 'Illustrative ex-showroom price (INR); verify locally before purchase.',
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    images: {
      type: [String],
      default: [],
    },
    imageAttribution: {
      type: String,
      default: '',
      trim: true,
    },
    specifications: {
      type: specificationsSchema,
      required: true,
    },
    features: {
      safety: { type: [String], default: [] },
      technology: { type: [String], default: [] },
      comfort: { type: [String], default: [] },
    },
    bodyType: {
      type: String,
      enum: BODY_TYPES,
      required: true,
      index: true,
    },
    fuelType: {
      type: String,
      enum: FUEL_TYPES,
      required: true,
      index: true,
    },
    featured: {
      type: Boolean,
      default: false,
      index: true,
    },
    isEstimatedSpec: {
      type: Boolean,
      default: true,
    },
    ratingAverage: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    ratingCount: {
      type: Number,
      default: 0,
      min: 0,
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

vehicleSchema.pre('validate', function generateSlug(next) {
  if (!this.slug && this.model) {
    this.slug = slugify(`${this.model}-${this.variant}-${this.year}`);
  } else if (this.slug) {
    this.slug = slugify(this.slug);
  }
  next();
});

vehicleSchema.index({ price: 1 });
vehicleSchema.index({ 'specifications.horsepower': -1 });
vehicleSchema.index({ 'specifications.seatingCapacity': 1 });
vehicleSchema.index({ 'specifications.transmission': 1 });
vehicleSchema.index({ ratingAverage: -1 });
vehicleSchema.index({ createdAt: -1 });
vehicleSchema.index({ model: 'text', variant: 'text', description: 'text' });

export const Vehicle = mongoose.models.Vehicle || mongoose.model('Vehicle', vehicleSchema);
