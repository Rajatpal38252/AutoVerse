import { Favourite } from '../models/Favourite.js';
import { Vehicle } from '../models/Vehicle.js';
import { ApiError, asyncHandler, sendSuccess } from '../utils/apiHelpers.js';

export const getFavourites = asyncHandler(async (req, res) => {
  const favourites = await Favourite.find({ userId: req.user._id })
    .populate({
      path: 'vehicleId',
      populate: { path: 'brandId', select: 'name slug logo country' },
    })
    .sort({ createdAt: -1 })
    .lean();

  const valid = favourites.filter((fav) => fav.vehicleId !== null);

  return sendSuccess(res, {
    message: 'Favourites retrieved successfully.',
    data: { favourites: valid },
    meta: { total: valid.length },
  });
});

export const addFavourite = asyncHandler(async (req, res, next) => {
  const { vehicleId } = req.body;
  if (!vehicleId) {
    return next(new ApiError(400, 'vehicleId is required.'));
  }

  const vehicle = await Vehicle.findById(vehicleId).select('_id');
  if (!vehicle) {
    return next(new ApiError(404, 'Vehicle not found.'));
  }

  const existing = await Favourite.findOne({ userId: req.user._id, vehicleId });
  if (existing) {
    return sendSuccess(res, {
      message: 'Vehicle is already in your garage.',
      data: { favourite: existing },
    });
  }

  const favourite = await Favourite.create({ userId: req.user._id, vehicleId });
  const populated = await Favourite.findById(favourite._id).populate({
    path: 'vehicleId',
    populate: { path: 'brandId', select: 'name slug logo country' },
  });

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Vehicle saved to My Garage.',
    data: { favourite: populated },
  });
});

export const removeFavourite = asyncHandler(async (req, res, next) => {
  const { vehicleId } = req.params;
  const deleted = await Favourite.findOneAndDelete({ userId: req.user._id, vehicleId });

  if (!deleted) {
    return next(new ApiError(404, 'Favourite vehicle not found in your garage.'));
  }

  return sendSuccess(res, {
    message: 'Vehicle removed from My Garage.',
  });
});
