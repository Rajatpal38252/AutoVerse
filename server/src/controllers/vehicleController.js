import mongoose from 'mongoose';
import { Vehicle } from '../models/Vehicle.js';
import { Brand } from '../models/Brand.js';
import { Review } from '../models/Review.js';
import { Favourite } from '../models/Favourite.js';
import { Comparison } from '../models/Comparison.js';
import { ApiError, asyncHandler, escapeRegex, sendSuccess, slugify } from '../utils/apiHelpers.js';

export const getVehicles = asyncHandler(async (req, res) => {
  const {
    search = '',
    brand = '',
    bodyType = '',
    fuelType = '',
    transmission = '',
    minPrice,
    maxPrice,
    minHp,
    maxHp,
    seats,
    electric,
    featured,
    sort = 'newest',
    page = 1,
    limit = 12,
  } = req.query;

  const filter = {};

  if (brand) {
    if (mongoose.Types.ObjectId.isValid(brand)) {
      filter.brandId = new mongoose.Types.ObjectId(brand);
    } else {
      const brandDocs = await Brand.find({
        slug: { $in: String(brand).split(',').map((b) => slugify(b)) },
      }).select('_id');
      if (brandDocs.length > 0) {
        filter.brandId = { $in: brandDocs.map((b) => b._id) };
      } else {
        return sendSuccess(res, {
          message: 'Vehicles retrieved successfully.',
          data: { vehicles: [] },
          meta: { total: 0, page: 1, limit: Number(limit) || 12, totalPages: 0 },
        });
      }
    }
  }

  if (bodyType) {
    filter.bodyType = { $in: String(bodyType).split(',').map((v) => v.trim()) };
  }

  if (fuelType) {
    filter.fuelType = { $in: String(fuelType).split(',').map((v) => v.trim()) };
  }

  if (electric === 'true') {
    filter.fuelType = 'Electric';
  }

  if (transmission) {
    filter['specifications.transmission'] = {
      $in: String(transmission).split(',').map((v) => v.trim()),
    };
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined && minPrice !== '') filter.price.$gte = Number(minPrice);
    if (maxPrice !== undefined && maxPrice !== '') filter.price.$lte = Number(maxPrice);
  }

  if (minHp !== undefined || maxHp !== undefined) {
    filter['specifications.horsepower'] = {};
    if (minHp !== undefined && minHp !== '') filter['specifications.horsepower'].$gte = Number(minHp);
    if (maxHp !== undefined && maxHp !== '') filter['specifications.horsepower'].$lte = Number(maxHp);
  }

  if (seats !== undefined && seats !== '') {
    filter['specifications.seatingCapacity'] = { $gte: Number(seats) };
  }

  if (featured === 'true') {
    filter.featured = true;
  }

  if (search) {
    const rx = new RegExp(escapeRegex(search), 'i');
    const matchingBrands = await Brand.find({ name: rx }).select('_id');
    filter.$or = [
      { model: rx },
      { variant: rx },
      { description: rx },
      { bodyType: rx },
      { fuelType: rx },
      ...(matchingBrands.length ? [{ brandId: { $in: matchingBrands.map((b) => b._id) } }] : []),
    ];
  }

  const sortMap = {
    newest: { createdAt: -1 },
    price_asc: { price: 1 },
    price_desc: { price: -1 },
    power_desc: { 'specifications.horsepower': -1 },
    power_asc: { 'specifications.horsepower': 1 },
    rating_desc: { ratingAverage: -1, ratingCount: -1 },
    year_desc: { year: -1 },
  };
  const sortOption = sortMap[sort] || sortMap.newest;

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(48, Math.max(1, Number(limit) || 12));
  const skip = (pageNum - 1) * limitNum;

  const [vehicles, total] = await Promise.all([
    Vehicle.find(filter)
      .populate('brandId', 'name slug logo country')
      .sort(sortOption)
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Vehicle.countDocuments(filter),
  ]);

  return sendSuccess(res, {
    message: 'Vehicles retrieved successfully.',
    data: { vehicles },
    meta: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
      hasNextPage: pageNum * limitNum < total,
      hasPrevPage: pageNum > 1,
    },
  });
});

export const getVehicleById = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const query = mongoose.Types.ObjectId.isValid(id) ? { _id: id } : { slug: slugify(id) };

  const vehicle = await Vehicle.findOne(query)
    .populate('brandId', 'name slug logo country foundedYear description')
    .lean();

  if (!vehicle) {
    return next(new ApiError(404, 'Vehicle not found.'));
  }

  const relatedVehicles = await Vehicle.find({
    _id: { $ne: vehicle._id },
    $or: [
      { bodyType: vehicle.bodyType },
      { brandId: vehicle.brandId?._id },
      { fuelType: vehicle.fuelType },
    ],
  })
    .populate('brandId', 'name slug logo country')
    .sort({ featured: -1, ratingAverage: -1 })
    .limit(4)
    .lean();

  return sendSuccess(res, {
    message: 'Vehicle details retrieved.',
    data: { vehicle, relatedVehicles },
  });
});

export const createVehicle = asyncHandler(async (req, res, next) => {
  const brand = await Brand.findById(req.body.brandId);
  if (!brand) {
    return next(new ApiError(404, 'Selected brand does not exist.'));
  }

  const slug = req.body.slug
    ? slugify(req.body.slug)
    : slugify(`${brand.name}-${req.body.model}-${req.body.variant}-${req.body.year}`);

  const existing = await Vehicle.findOne({ slug });
  if (existing) {
    return next(new ApiError(409, 'A vehicle with this model, variant, and year already exists.'));
  }

  const vehicle = await Vehicle.create({
    brandId: req.body.brandId,
    model: req.body.model,
    slug,
    variant: req.body.variant,
    year: Number(req.body.year),
    price: Number(req.body.price),
    priceNote:
      req.body.priceNote || 'Illustrative ex-showroom price (INR); verify locally before purchase.',
    description: req.body.description,
    images: Array.isArray(req.body.images) ? req.body.images.filter(Boolean) : [],
    imageAttribution: req.body.imageAttribution || '',
    specifications: req.body.specifications,
    features: {
      safety: Array.isArray(req.body.features?.safety) ? req.body.features.safety : [],
      technology: Array.isArray(req.body.features?.technology) ? req.body.features.technology : [],
      comfort: Array.isArray(req.body.features?.comfort) ? req.body.features.comfort : [],
    },
    bodyType: req.body.bodyType,
    fuelType: req.body.fuelType,
    featured: Boolean(req.body.featured),
    isEstimatedSpec: req.body.isEstimatedSpec !== undefined ? Boolean(req.body.isEstimatedSpec) : true,
  });

  const populated = await Vehicle.findById(vehicle._id).populate('brandId', 'name slug logo country');

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Vehicle created successfully.',
    data: { vehicle: populated },
  });
});

export const updateVehicle = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const existing = await Vehicle.findById(id);
  if (!existing) {
    return next(new ApiError(404, 'Vehicle not found.'));
  }

  if (req.body.brandId && String(req.body.brandId) !== String(existing.brandId)) {
    const brand = await Brand.findById(req.body.brandId);
    if (!brand) {
      return next(new ApiError(404, 'Selected brand does not exist.'));
    }
  }

  const allowed = [
    'brandId',
    'model',
    'variant',
    'year',
    'price',
    'priceNote',
    'description',
    'images',
    'imageAttribution',
    'specifications',
    'features',
    'bodyType',
    'fuelType',
    'featured',
    'isEstimatedSpec',
  ];

  const updates = {};
  for (const field of allowed) {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  }

  const updated = await Vehicle.findByIdAndUpdate(id, { $set: updates }, { new: true, runValidators: true })
    .populate('brandId', 'name slug logo country');

  return sendSuccess(res, {
    message: 'Vehicle updated successfully.',
    data: { vehicle: updated },
  });
});

export const deleteVehicle = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const vehicle = await Vehicle.findById(id);
  if (!vehicle) {
    return next(new ApiError(404, 'Vehicle not found.'));
  }

  await Promise.all([
    Review.deleteMany({ vehicleId: vehicle._id }),
    Favourite.deleteMany({ vehicleId: vehicle._id }),
    Comparison.deleteMany({ vehicleIds: vehicle._id }),
    vehicle.deleteOne(),
  ]);

  return sendSuccess(res, {
    message: 'Vehicle and associated references deleted successfully.',
  });
});

export const getVehicleStatsSummary = asyncHandler(async (_req, res) => {
  const [totalVehicles, totalBrands, bodyCounts, fuelCounts, priceBounds] = await Promise.all([
    Vehicle.countDocuments(),
    Brand.countDocuments(),
    Vehicle.aggregate([{ $group: { _id: '$bodyType', count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
    Vehicle.aggregate([{ $group: { _id: '$fuelType', count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
    Vehicle.aggregate([
      {
        $group: {
          _id: null,
          minPrice: { $min: '$price' },
          maxPrice: { $max: '$price' },
          maxHp: { $max: '$specifications.horsepower' },
        },
      },
    ]),
  ]);

  return sendSuccess(res, {
    message: 'Catalog summary retrieved.',
    data: {
      totalVehicles,
      totalBrands,
      bodyTypes: bodyCounts.map((b) => ({ name: b._id, count: b.count })),
      fuelTypes: fuelCounts.map((f) => ({ name: f._id, count: f.count })),
      bounds: priceBounds[0] || { minPrice: 0, maxPrice: 0, maxHp: 0 },
    },
  });
});
