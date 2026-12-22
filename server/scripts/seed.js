import dotenv from 'dotenv';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { Brand } from '../src/models/Brand.js';
import { Vehicle } from '../src/models/Vehicle.js';
import { slugify } from '../src/utils/apiHelpers.js';
import { brandsSeedData } from './data/brandsData.js';
import { vehiclesSeedData } from './data/vehiclesData.js';

dotenv.config();

async function seedDatabase() {
  try {
    await connectDB();
    console.log('[seed] Starting idempotent database seed...');

    const brandMap = new Map();
    let brandsCreated = 0;
    let brandsUpdated = 0;

    for (const brandData of brandsSeedData) {
      const existing = await Brand.findOne({ slug: brandData.slug });
      if (existing) {
        await Brand.updateOne({ _id: existing._id }, { $set: brandData });
        brandMap.set(brandData.slug, existing._id);
        brandsUpdated += 1;
      } else {
        const created = await Brand.create(brandData);
        brandMap.set(brandData.slug, created._id);
        brandsCreated += 1;
      }
    }

    let vehiclesCreated = 0;
    let vehiclesUpdated = 0;

    for (const item of vehiclesSeedData) {
      const { brandSlug, ...vehicleData } = item;
      const brandId = brandMap.get(brandSlug);
      if (!brandId) {
        console.warn(`[seed] Skipping ${vehicleData.model}: unknown brand slug "${brandSlug}"`);
        continue;
      }

      const slug = slugify(`${brandSlug}-${vehicleData.model}-${vehicleData.variant}-${vehicleData.year}`);
      const payload = { ...vehicleData, brandId, slug };

      const existing = await Vehicle.findOne({ slug });
      if (existing) {
        await Vehicle.updateOne({ _id: existing._id }, { $set: payload });
        vehiclesUpdated += 1;
      } else {
        await Vehicle.create(payload);
        vehiclesCreated += 1;
      }
    }

    console.log(
      `[seed] Brands -> created: ${brandsCreated}, updated: ${brandsUpdated} (total: ${brandsSeedData.length})`
    );
    console.log(
      `[seed] Vehicles -> created: ${vehiclesCreated}, updated: ${vehiclesUpdated} (total: ${vehiclesSeedData.length})`
    );
    console.log('[seed] Completed successfully.');
  } catch (err) {
    console.error('[seed] Failed:', err.message);
    process.exitCode = 1;
  } finally {
    await disconnectDB();
  }
}

seedDatabase();
