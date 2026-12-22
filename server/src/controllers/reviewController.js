import { Review } from '../models/Review.js';
import { Vehicle } from '../models/Vehicle.js';
import { ApiError, asyncHandler, sendSuccess } from '../utils/apiHelpers.js';

export const getVehicleReviews = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const vehicle = await Vehicle.findById(id).select('_id');
  if (!vehicle) {
    return next(new ApiError(404, 'Vehicle not found.'));
  }

  const filter = { vehicleId: id };
  if (!req.user || req.user.role !== 'admin') {
    filter.moderationStatus = 'approved';
  }

  const reviews = await Review.find(filter)
    .populate('userId', 'name avatar')
    .sort({ createdAt: -1 })
    .lean();

  return sendSuccess(res, {
    message: 'Reviews retrieved successfully.',
    data: { reviews },
    meta: { total: reviews.length },
  });
});

export const getMyReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ userId: req.user._id })
    .populate({
      path: 'vehicleId',
      select: 'model variant year price images slug brandId',
      populate: { path: 'brandId', select: 'name slug' },
    })
    .sort({ createdAt: -1 })
    .lean();

  return sendSuccess(res, {
    message: 'Your reviews retrieved successfully.',
    data: { reviews },
    meta: { total: reviews.length },
  });
});

export const createReview = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { rating, title, comment } = req.body;

  const vehicle = await Vehicle.findById(id);
  if (!vehicle) {
    return next(new ApiError(404, 'Vehicle not found.'));
  }

  const existing = await Review.findOne({ userId: req.user._id, vehicleId: id });
  if (existing) {
    return next(new ApiError(409, 'You have already reviewed this vehicle. Edit your existing review instead.'));
  }

  const review = await Review.create({
    userId: req.user._id,
    vehicleId: id,
    rating: Number(rating),
    title,
    comment,
    moderationStatus: 'approved',
  });

  await Review.recalculateVehicleRating(id);

  const populated = await Review.findById(review._id).populate('userId', 'name avatar');

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Review submitted successfully.',
    data: { review: populated },
  });
});

export const updateReview = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const review = await Review.findById(id);
  if (!review) {
    return next(new ApiError(404, 'Review not found.'));
  }

  if (String(review.userId) !== String(req.user._id) && req.user.role !== 'admin') {
    return next(new ApiError(403, 'You can only edit your own reviews.'));
  }

  if (req.body.rating !== undefined) review.rating = Number(req.body.rating);
  if (req.body.title !== undefined) review.title = req.body.title;
  if (req.body.comment !== undefined) review.comment = req.body.comment;

  await review.save();
  await Review.recalculateVehicleRating(review.vehicleId);

  const populated = await Review.findById(review._id).populate('userId', 'name avatar');

  return sendSuccess(res, {
    message: 'Review updated successfully.',
    data: { review: populated },
  });
});

export const deleteReview = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const review = await Review.findById(id);
  if (!review) {
    return next(new ApiError(404, 'Review not found.'));
  }

  if (String(review.userId) !== String(req.user._id) && req.user.role !== 'admin') {
    return next(new ApiError(403, 'You can only delete your own reviews.'));
  }

  const vehicleId = review.vehicleId;
  await review.deleteOne();
  await Review.recalculateVehicleRating(vehicleId);

  return sendSuccess(res, {
    message: 'Review deleted successfully.',
  });
});
