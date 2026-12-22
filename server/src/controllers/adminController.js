import { User } from '../models/User.js';
import { Vehicle } from '../models/Vehicle.js';
import { Brand } from '../models/Brand.js';
import { Review } from '../models/Review.js';
import { ContactMessage } from '../models/ContactMessage.js';
import { ApiError, asyncHandler, escapeRegex, sendSuccess } from '../utils/apiHelpers.js';

export const getAdminStats = asyncHandler(async (_req, res) => {
  const [
    totalUsers,
    totalVehicles,
    totalBrands,
    totalReviews,
    featuredVehicles,
    pendingReviews,
    unreadMessages,
    brandDistribution,
    fuelDistribution,
    bodyDistribution,
    recentUsers,
    recentReviews,
  ] = await Promise.all([
    User.countDocuments(),
    Vehicle.countDocuments(),
    Brand.countDocuments(),
    Review.countDocuments(),
    Vehicle.countDocuments({ featured: true }),
    Review.countDocuments({ moderationStatus: 'pending' }),
    ContactMessage.countDocuments({ status: 'new' }),
    Vehicle.aggregate([
      { $group: { _id: '$brandId', count: { $sum: 1 } } },
      {
        $lookup: {
          from: 'brands',
          localField: '_id',
          foreignField: '_id',
          as: 'brand',
        },
      },
      { $unwind: '$brand' },
      { $project: { _id: 0, name: '$brand.name', count: 1 } },
      { $sort: { count: -1 } },
    ]),
    Vehicle.aggregate([
      { $group: { _id: '$fuelType', count: { $sum: 1 } } },
      { $project: { _id: 0, name: '$_id', count: 1 } },
      { $sort: { count: -1 } },
    ]),
    Vehicle.aggregate([
      { $group: { _id: '$bodyType', count: { $sum: 1 } } },
      { $project: { _id: 0, name: '$_id', count: 1 } },
      { $sort: { count: -1 } },
    ]),
    User.find().select('name email role isActive createdAt').sort({ createdAt: -1 }).limit(6).lean(),
    Review.find()
      .populate('userId', 'name email')
      .populate('vehicleId', 'model variant')
      .sort({ createdAt: -1 })
      .limit(6)
      .lean(),
  ]);

  return sendSuccess(res, {
    message: 'Admin analytics retrieved successfully.',
    data: {
      counts: {
        totalUsers,
        totalVehicles,
        totalBrands,
        totalReviews,
        featuredVehicles,
        pendingReviews,
        unreadMessages,
      },
      charts: {
        brandDistribution,
        fuelDistribution,
        bodyDistribution,
      },
      recentUsers,
      recentReviews,
    },
  });
});

export const getAdminUsers = asyncHandler(async (req, res) => {
  const { search = '', role = '', page = 1, limit = 15 } = req.query;
  const filter = {};
  if (search) {
    const rx = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ name: rx }, { email: rx }];
  }
  if (role && ['user', 'admin'].includes(role)) {
    filter.role = role;
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 15));
  const skip = (pageNum - 1) * limitNum;

  const [users, total] = await Promise.all([
    User.find(filter)
      .select('name email role isActive avatar createdAt')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .lean(),
    User.countDocuments(filter),
  ]);

  return sendSuccess(res, {
    message: 'Users retrieved successfully.',
    data: { users },
    meta: { total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) },
  });
});

export const updateAdminUser = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const user = await User.findById(id);
  if (!user) {
    return next(new ApiError(404, 'User not found.'));
  }

  // Prevent admins from accidentally locking themselves out or demoting themselves
  if (String(user._id) === String(req.user._id)) {
    if (req.body.role && req.body.role !== 'admin') {
      return next(new ApiError(400, 'You cannot remove your own administrator role.'));
    }
    if (req.body.isActive === false) {
      return next(new ApiError(400, 'You cannot deactivate your own account.'));
    }
  }

  if (req.body.role && ['user', 'admin'].includes(req.body.role)) {
    user.role = req.body.role;
  }
  if (typeof req.body.isActive === 'boolean') {
    user.isActive = req.body.isActive;
  }

  await user.save();

  return sendSuccess(res, {
    message: 'User updated successfully.',
    data: { user: user.toJSON() },
  });
});

export const getAdminReviews = asyncHandler(async (req, res) => {
  const { status = '', search = '', page = 1, limit = 15 } = req.query;
  const filter = {};
  if (status && ['approved', 'pending', 'rejected'].includes(status)) {
    filter.moderationStatus = status;
  }
  if (search) {
    const rx = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ title: rx }, { comment: rx }];
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 15));
  const skip = (pageNum - 1) * limitNum;

  const [reviews, total] = await Promise.all([
    Review.find(filter)
      .populate('userId', 'name email')
      .populate({
        path: 'vehicleId',
        select: 'model variant year brandId',
        populate: { path: 'brandId', select: 'name' },
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Review.countDocuments(filter),
  ]);

  return sendSuccess(res, {
    message: 'Reviews retrieved for moderation.',
    data: { reviews },
    meta: { total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) },
  });
});

export const moderateReview = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { moderationStatus } = req.body;

  if (!['approved', 'pending', 'rejected'].includes(moderationStatus)) {
    return next(new ApiError(400, 'moderationStatus must be approved, pending, or rejected.'));
  }

  const review = await Review.findByIdAndUpdate(
    id,
    { $set: { moderationStatus } },
    { new: true }
  )
    .populate('userId', 'name email')
    .populate('vehicleId', 'model variant');

  if (!review) {
    return next(new ApiError(404, 'Review not found.'));
  }

  await Review.recalculateVehicleRating(review.vehicleId._id || review.vehicleId);

  return sendSuccess(res, {
    message: `Review marked as ${moderationStatus}.`,
    data: { review },
  });
});

export const getContactMessages = asyncHandler(async (_req, res) => {
  const messages = await ContactMessage.find().sort({ createdAt: -1 }).limit(100).lean();
  return sendSuccess(res, {
    message: 'Contact messages retrieved.',
    data: { messages },
    meta: { total: messages.length },
  });
});
