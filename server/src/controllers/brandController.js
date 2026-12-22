import mongoose from 'mongoose';
import { Brand } from '../models/Brand.js';
import { Vehicle } from '../models/Vehicle.js';
import { ApiError, asyncHandler, escapeRegex, sendSuccess, slugify } from '../utils/apiHelpers.js';

export const getBrands = asyncHandler(async (req, res) => {
  const { search = '', country = '' } = req.query;
  const filter = {};

  if (search) {
    const rx = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ name: rx }, { country: rx }, { description: rx }];
  }
  if (country) {
    filter.country = new RegExp(`^${escapeRegex(country)}$`, 'i');
  }

  const brands = await Brand.find(filter).sort({ name: 1 }).lean();

  const counts = await Vehicle.aggregate([
    { $group: { _id: '$brandId', vehicleCount: { $sum: 1 } } },
  ]);
  const countMap = new Map(counts.map((c) => [String(c._id), c.vehicleCount]));

  const data = brands.map((brand) => ({
    ...brand,
    vehicleCount: countMap.get(String(brand._id)) || 0,
  }));

  return sendSuccess(res, {
    message: 'Brands retrieved successfully.',
    data: { brands: data },
    meta: { total: data.length },
  });
});

export const getBrandById = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const query = mongoose.Types.ObjectId.isValid(id) ? { _id: id } : { slug: slugify(id) };

  const brand = await Brand.findOne(query).lean();
  if (!brand) {
    return next(new ApiError(404, 'Brand not found.'));
  }

  const vehicles = await Vehicle.find({ brandId: brand._id })
    .populate('brandId', 'name slug logo country')
    .sort({ featured: -1, createdAt: -1 })
    .lean();

  return sendSuccess(res, {
    message: 'Brand details retrieved.',
    data: { brand: { ...brand, vehicleCount: vehicles.length }, vehicles },
  });
});

export const createBrand = asyncHandler(async (req, res, next) => {
  const { name, country, description, logo, foundedYear, website } = req.body;
  const slug = slugify(name);

  const existing = await Brand.findOne({ $or: [{ name: new RegExp(`^${escapeRegex(name)}$`, 'i') }, { slug }] });
  if (existing) {
    return next(new ApiError(409, 'A brand with this name already exists.'));
  }

  const brand = await Brand.create({
    name,
    slug,
    country,
    description,
    logo: logo || '',
    foundedYear: foundedYear ? Number(foundedYear) : undefined,
    website: website || '',
  });

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Brand created successfully.',
    data: { brand },
  });
});

export const updateBrand = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const updates = {};
  for (const field of ['name', 'country', 'description', 'logo', 'foundedYear', 'website']) {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  }
  if (updates.name) {
    updates.slug = slugify(updates.name);
  }

  const brand = await Brand.findByIdAndUpdate(id, { $set: updates }, { new: true, runValidators: true });
  if (!brand) {
    return next(new ApiError(404, 'Brand not found.'));
  }

  return sendSuccess(res, {
    message: 'Brand updated successfully.',
    data: { brand },
  });
});

export const deleteBrand = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const brand = await Brand.findById(id);
  if (!brand) {
    return next(new ApiError(404, 'Brand not found.'));
  }

  const linkedCount = await Vehicle.countDocuments({ brandId: brand._id });
  if (linkedCount > 0) {
    return next(
      new ApiError(
        409,
        `Cannot delete ${brand.name} while ${linkedCount} vehicle(s) reference it. Reassign or delete those vehicles first.`
      )
    );
  }

  await brand.deleteOne();

  return sendSuccess(res, {
    message: 'Brand deleted successfully.',
  });
});
