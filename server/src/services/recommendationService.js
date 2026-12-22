/**
 * Transparent Rule-Based Vehicle Recommendation Engine
 * NOTE: This engine uses deterministic weighted rules — NOT artificial intelligence.
 */

const WEIGHTS = {
  budget: 30,
  bodyType: 20,
  fuelType: 15,
  seating: 15,
  drivingStyle: 12,
  priorities: 8,
};

export function scoreVehicle(vehicle, criteria = {}) {
  const {
    budgetMin = 0,
    budgetMax = null,
    bodyTypes = [],
    fuelTypes = [],
    minSeats = null,
    drivingStyle = 'mixed',
    priorities = [],
  } = criteria;

  let score = 0;
  let maxScore = 0;
  const reasons = [];
  const tradeOffs = [];

  const specs = vehicle.specifications || {};
  const allFeatures = [
    ...(vehicle.features?.safety || []),
    ...(vehicle.features?.technology || []),
    ...(vehicle.features?.comfort || []),
  ].map((f) => String(f).toLowerCase());

  // 1. Budget scoring (30 pts)
  maxScore += WEIGHTS.budget;
  if (budgetMax && Number(budgetMax) > 0) {
    const maxB = Number(budgetMax);
    const minB = Number(budgetMin) || 0;
    if (vehicle.price <= maxB && vehicle.price >= minB) {
      score += WEIGHTS.budget;
      reasons.push(`Fits within your target budget (₹${(vehicle.price / 100000).toFixed(2)} Lakh).`);
    } else if (vehicle.price > maxB && vehicle.price <= maxB * 1.15) {
      score += Math.round(WEIGHTS.budget * 0.55);
      tradeOffs.push(
        `Slightly above budget by ₹${((vehicle.price - maxB) / 100000).toFixed(2)} Lakh.`
      );
    } else if (vehicle.price < minB && vehicle.price >= minB * 0.8) {
      score += Math.round(WEIGHTS.budget * 0.7);
      reasons.push('More affordable than your minimum target range.');
    } else {
      tradeOffs.push(
        vehicle.price > maxB
          ? 'Significantly exceeds your selected maximum budget.'
          : 'Priced well below your preferred bracket.'
      );
    }
  } else {
    score += WEIGHTS.budget;
  }

  // 2. Body type scoring (20 pts)
  maxScore += WEIGHTS.bodyType;
  if (Array.isArray(bodyTypes) && bodyTypes.length > 0) {
    if (bodyTypes.includes(vehicle.bodyType)) {
      score += WEIGHTS.bodyType;
      reasons.push(`Matches your preferred ${vehicle.bodyType} body style.`);
    } else {
      tradeOffs.push(`Is a ${vehicle.bodyType} rather than ${bodyTypes.join(' / ')}.`);
    }
  } else {
    score += WEIGHTS.bodyType;
  }

  // 3. Fuel type scoring (15 pts)
  maxScore += WEIGHTS.fuelType;
  if (Array.isArray(fuelTypes) && fuelTypes.length > 0) {
    if (fuelTypes.includes(vehicle.fuelType)) {
      score += WEIGHTS.fuelType;
      reasons.push(`Runs on your preferred ${vehicle.fuelType} powertrain.`);
    } else if (fuelTypes.includes('Electric') && vehicle.fuelType === 'Hybrid') {
      score += Math.round(WEIGHTS.fuelType * 0.55);
      tradeOffs.push('Uses a Hybrid powertrain rather than full Electric.');
    } else {
      tradeOffs.push(`Uses ${vehicle.fuelType} instead of ${fuelTypes.join(' / ')}.`);
    }
  } else {
    score += WEIGHTS.fuelType;
  }

  // 4. Seating capacity (15 pts)
  maxScore += WEIGHTS.seating;
  if (minSeats && Number(minSeats) > 0) {
    const required = Number(minSeats);
    const actual = Number(specs.seatingCapacity) || 0;
    if (actual >= required) {
      score += WEIGHTS.seating;
      reasons.push(`Offers ${actual} seats, meeting your ${required}-seat requirement.`);
    } else if (actual === required - 1) {
      score += Math.round(WEIGHTS.seating * 0.35);
      tradeOffs.push(`Has ${actual} seats (${required - actual} fewer than requested).`);
    } else {
      tradeOffs.push(`Limited to ${actual} seats (below your ${required}-seat need).`);
    }
  } else {
    score += WEIGHTS.seating;
  }

  // 5. Driving style (12 pts)
  maxScore += WEIGHTS.drivingStyle;
  switch (drivingStyle) {
    case 'city': {
      if (['Hatchback', 'Sedan', 'Crossover'].includes(vehicle.bodyType)) score += 5;
      if (['Automatic', 'CVT', 'AMT', 'DCT', 'Single-Speed'].includes(specs.transmission)) {
        score += 4;
        reasons.push(`${specs.transmission} gearbox makes city traffic easier.`);
      }
      if (vehicle.fuelType === 'Electric' || (specs.mileageKmpl && specs.mileageKmpl >= 16)) {
        score += 3;
        reasons.push(
          vehicle.fuelType === 'Electric'
            ? 'Zero tailpipe emissions ideal for daily urban commutes.'
            : `Strong city efficiency (${specs.mileageKmpl} km/l estimated).`
        );
      } else {
        tradeOffs.push('May have higher running costs in dense stop-and-go traffic.');
      }
      break;
    }
    case 'highway': {
      if (specs.horsepower >= 130) {
        score += 5;
        reasons.push(`Confident highway overtaking power (${specs.horsepower} bhp).`);
      }
      if (specs.mileageKmpl >= 15 || specs.electricRangeKm >= 450) {
        score += 4;
        reasons.push('Good cruising range between fuel/charging stops.');
      } else {
        tradeOffs.push('Frequent refuelling or charging stops on long trips.');
      }
      if (['Sedan', 'SUV', 'Crossover'].includes(vehicle.bodyType)) score += 3;
      break;
    }
    case 'performance': {
      if (specs.horsepower >= 220) {
        score += 6;
        reasons.push(`High output engine/motor (${specs.horsepower} bhp, ${specs.torqueNm} Nm).`);
      } else if (specs.horsepower >= 150) {
        score += 3;
      } else {
        tradeOffs.push('Modest power output compared to enthusiast-focused models.');
      }
      if (specs.accelerationSec && specs.accelerationSec <= 6.5) {
        score += 6;
        reasons.push(`Quick 0–100 km/h sprint (~${specs.accelerationSec} s).`);
      } else if (specs.accelerationSec && specs.accelerationSec <= 9) {
        score += 3;
      }
      break;
    }
    case 'family': {
      if (specs.seatingCapacity >= 5) score += 4;
      if (specs.safetyRating && specs.safetyRating >= 4) {
        score += 4;
        reasons.push(`Strong safety rating (${specs.safetyRating}/5).`);
      } else {
        tradeOffs.push('Verify latest crash-test safety ratings for family use.');
      }
      if (specs.bootSpaceLiters && specs.bootSpaceLiters >= 400) {
        score += 4;
        reasons.push(`Practical luggage space (${specs.bootSpaceLiters} L).`);
      }
      break;
    }
    case 'offroad': {
      if (['AWD', '4WD'].includes(specs.drivetrain)) {
        score += 7;
        reasons.push(`${specs.drivetrain} drivetrain enhances rough-terrain traction.`);
      } else {
        tradeOffs.push(`${specs.drivetrain} layout is less suited for heavy off-roading.`);
      }
      if (vehicle.bodyType === 'SUV') score += 5;
      break;
    }
    default: {
      score += WEIGHTS.drivingStyle;
      break;
    }
  }

  // 6. Preferred features / priorities (8 pts)
  maxScore += WEIGHTS.priorities;
  if (Array.isArray(priorities) && priorities.length > 0) {
    let matchedCount = 0;
    for (const priority of priorities) {
      const p = String(priority).toLowerCase();
      if (p === 'safety') {
        if ((specs.safetyRating && specs.safetyRating >= 4) || allFeatures.some((f) => f.includes('adas') || f.includes('airbag'))) {
          matchedCount += 1;
        }
      } else if (p === 'efficiency') {
        if (vehicle.fuelType === 'Electric' || vehicle.fuelType === 'Hybrid' || specs.mileageKmpl >= 17) {
          matchedCount += 1;
        }
      } else if (p === 'technology') {
        if (allFeatures.some((f) => f.includes('touchscreen') || f.includes('cockpit') || f.includes('carplay') || f.includes('connected') || f.includes('camera'))) {
          matchedCount += 1;
        }
      } else if (p === 'performance') {
        if (specs.horsepower >= 180) {
          matchedCount += 1;
        }
      } else if (p === 'comfort') {
        if (allFeatures.some((f) => f.includes('sunroof') || f.includes('ventilated') || f.includes('climate') || f.includes('leather'))) {
          matchedCount += 1;
        }
      }
    }
    const ratio = matchedCount / priorities.length;
    score += Math.round(WEIGHTS.priorities * ratio);
    if (matchedCount > 0) {
      reasons.push(`Aligns with ${matchedCount} of ${priorities.length} selected priorities.`);
    } else {
      tradeOffs.push('Does not strongly match all of your selected priority tags.');
    }
  } else {
    score += WEIGHTS.priorities;
  }

  const matchPercentage = maxScore > 0 ? Math.min(100, Math.round((score / maxScore) * 100)) : 0;

  return {
    matchPercentage,
    score,
    maxScore,
    reasons: reasons.slice(0, 4),
    tradeOffs: tradeOffs.slice(0, 3),
  };
}

export function rankRecommendations(vehicles, criteria = {}, limit = 8) {
  const scored = vehicles.map((vehicle) => {
    const result = scoreVehicle(vehicle, criteria);
    return {
      vehicle,
      ...result,
    };
  });

  scored.sort((a, b) => {
    if (b.matchPercentage !== a.matchPercentage) return b.matchPercentage - a.matchPercentage;
    if ((b.vehicle.ratingAverage || 0) !== (a.vehicle.ratingAverage || 0)) {
      return (b.vehicle.ratingAverage || 0) - (a.vehicle.ratingAverage || 0);
    }
    return a.vehicle.price - b.vehicle.price;
  });

  return scored.slice(0, limit);
}
