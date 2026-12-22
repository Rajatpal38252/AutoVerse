import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    vehicleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vehicle',
      required: true,
      index: true,
    },
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: [1, 'Rating must be between 1 and 5'],
      max: [5, 'Rating must be between 1 and 5'],
    },
    title: {
      type: String,
      required: [true, 'Review title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    comment: {
      type: String,
      required: [true, 'Review comment is required'],
      trim: true,
      minlength: [10, 'Comment must be at least 10 characters'],
      maxlength: [1500, 'Comment cannot exceed 1500 characters'],
    },
    moderationStatus: {
      type: String,
      enum: ['approved', 'pending', 'rejected'],
      default: 'approved',
      index: true,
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

// One review per user per vehicle
reviewSchema.index({ userId: 1, vehicleId: 1 }, { unique: true });
reviewSchema.index({ vehicleId: 1, moderationStatus: 1, createdAt: -1 });

reviewSchema.statics.recalculateVehicleRating = async function recalculateVehicleRating(vehicleId) {
  const Vehicle = mongoose.model('Vehicle');
  const stats = await this.aggregate([
    {
      $match: {
        vehicleId: new mongoose.Types.ObjectId(vehicleId),
        moderationStatus: 'approved',
      },
    },
    {
      $group: {
        _id: '$vehicleId',
        ratingAverage: { $avg: '$rating' },
        ratingCount: { $sum: 1 },
      },
    },
  ]);

  if (stats.length > 0) {
    await Vehicle.findByIdAndUpdate(vehicleId, {
      ratingAverage: Math.round(stats[0].ratingAverage * 10) / 10,
      ratingCount: stats[0].ratingCount,
    });
  } else {
    await Vehicle.findByIdAndUpdate(vehicleId, {
      ratingAverage: 0,
      ratingCount: 0,
    });
  }
};

export const Review = mongoose.models.Review || mongoose.model('Review', reviewSchema);
