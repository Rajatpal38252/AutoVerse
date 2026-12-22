import { User } from '../models/User.js';
import { Favourite } from '../models/Favourite.js';
import { Comparison } from '../models/Comparison.js';
import { Review } from '../models/Review.js';
import { ApiError, asyncHandler, sendSuccess } from '../utils/apiHelpers.js';

export const getProfile = asyncHandler(async (req, res) => {
  const [favouritesCount, comparisonsCount, reviewsCount] = await Promise.all([
    Favourite.countDocuments({ userId: req.user._id }),
    Comparison.countDocuments({ userId: req.user._id }),
    Review.countDocuments({ userId: req.user._id }),
  ]);

  return sendSuccess(res, {
    message: 'Profile fetched successfully.',
    data: {
      user: req.user,
      stats: {
        favouritesCount,
        comparisonsCount,
        reviewsCount,
      },
    },
  });
});

export const updateProfile = asyncHandler(async (req, res, next) => {
  const allowedFields = {};
  if (req.body.name !== undefined) allowedFields.name = req.body.name;
  if (req.body.avatar !== undefined) allowedFields.avatar = req.body.avatar;

  if (req.body.preferences && typeof req.body.preferences === 'object') {
    const prefs = req.body.preferences;
    if (prefs.theme !== undefined) allowedFields['preferences.theme'] = prefs.theme;
    if (prefs.budgetMax !== undefined) allowedFields['preferences.budgetMax'] = Number(prefs.budgetMax);
    if (Array.isArray(prefs.preferredFuelTypes)) {
      allowedFields['preferences.preferredFuelTypes'] = prefs.preferredFuelTypes.slice(0, 5);
    }
    if (Array.isArray(prefs.preferredBodyTypes)) {
      allowedFields['preferences.preferredBodyTypes'] = prefs.preferredBodyTypes.slice(0, 7);
    }
  }

  if (Object.keys(allowedFields).length === 0) {
    return next(new ApiError(400, 'No valid profile fields provided to update.'));
  }

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { $set: allowedFields },
    { new: true, runValidators: true }
  );

  return sendSuccess(res, {
    message: 'Profile updated successfully.',
    data: { user },
  });
});
