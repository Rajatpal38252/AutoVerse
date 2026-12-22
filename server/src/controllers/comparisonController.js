import { Comparison } from '../models/Comparison.js';
import { Vehicle } from '../models/Vehicle.js';
import { ApiError, asyncHandler, sendSuccess } from '../utils/apiHelpers.js';

export const getComparisons = asyncHandler(async (req, res) => {
  const comparisons = await Comparison.find({ userId: req.user._id })
    .populate({
      path: 'vehicleIds',
      populate: { path: 'brandId', select: 'name slug logo country' },
    })
    .sort({ createdAt: -1 })
    .lean();

  const data = comparisons.map((c) => ({
    ...c,
    vehicles: (c.vehicleIds || []).filter(Boolean),
  }));

  return sendSuccess(res, {
    message: 'Comparison history retrieved successfully.',
    data: { comparisons: data },
    meta: { total: data.length },
  });
});

export const createComparison = asyncHandler(async (req, res, next) => {
  const rawIds = req.body.vehicleIds || [];
  const uniqueIds = [...new Set(rawIds.map((id) => String(id)))];

  if (uniqueIds.length < 2 || uniqueIds.length > 3) {
    return next(new ApiError(400, 'Please select 2 or 3 distinct vehicles to compare.'));
  }

  const vehicles = await Vehicle.find({ _id: { $in: uniqueIds } })
    .populate('brandId', 'name slug')
    .lean();

  if (vehicles.length !== uniqueIds.length) {
    return next(new ApiError(404, 'One or more selected vehicles were not found.'));
  }

  const label =
    req.body.label ||
    vehicles
      .map((v) => `${v.brandId?.name || ''} ${v.model}`.trim())
      .join(' vs ');

  const comparison = await Comparison.create({
    userId: req.user._id,
    vehicleIds: uniqueIds,
    label: label.slice(0, 120),
  });

  const populated = await Comparison.findById(comparison._id).populate({
    path: 'vehicleIds',
    populate: { path: 'brandId', select: 'name slug logo country' },
  });

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Comparison saved to your history.',
    data: {
      comparison: {
        ...populated.toJSON(),
        vehicles: populated.vehicleIds,
      },
    },
  });
});

export const deleteComparison = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const comparison = await Comparison.findById(id);

  if (!comparison) {
    return next(new ApiError(404, 'Comparison record not found.'));
  }

  if (String(comparison.userId) !== String(req.user._id) && req.user.role !== 'admin') {
    return next(new ApiError(403, 'You can only delete your own comparison history.'));
  }

  await comparison.deleteOne();

  return sendSuccess(res, {
    message: 'Comparison removed from history.',
  });
});
