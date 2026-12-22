import { Vehicle } from '../models/Vehicle.js';
import { rankRecommendations } from '../services/recommendationService.js';
import { asyncHandler, sendSuccess } from '../utils/apiHelpers.js';

export const getRecommendations = asyncHandler(async (req, res) => {
  const {
    budgetMin = 0,
    budgetMax = null,
    bodyTypes = [],
    fuelTypes = [],
    minSeats = null,
    drivingStyle = 'mixed',
    priorities = [],
    limit = 9,
  } = req.body;

  const vehicles = await Vehicle.find()
    .populate('brandId', 'name slug logo country')
    .lean();

  const recommendations = rankRecommendations(
    vehicles,
    { budgetMin, budgetMax, bodyTypes, fuelTypes, minSeats, drivingStyle, priorities },
    Math.min(18, Math.max(1, Number(limit) || 9))
  );

  return sendSuccess(res, {
    message: 'Rule-based vehicle recommendations generated.',
    data: {
      engine: 'rule-based',
      disclaimer:
        'Recommendations are computed with a transparent weighted scoring algorithm — not artificial intelligence.',
      criteria: { budgetMin, budgetMax, bodyTypes, fuelTypes, minSeats, drivingStyle, priorities },
      recommendations,
    },
    meta: { totalEvaluated: vehicles.length, returned: recommendations.length },
  });
});
