import mongoose from 'mongoose';

const comparisonSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    vehicleIds: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle' }],
      validate: {
        validator(ids) {
          return Array.isArray(ids) && ids.length >= 2 && ids.length <= 3;
        },
        message: 'A comparison must include 2 or 3 vehicles',
      },
      required: true,
    },
    label: {
      type: String,
      default: '',
      trim: true,
      maxlength: [120, 'Label cannot exceed 120 characters'],
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

comparisonSchema.index({ userId: 1, createdAt: -1 });

export const Comparison = mongoose.models.Comparison || mongoose.model('Comparison', comparisonSchema);
