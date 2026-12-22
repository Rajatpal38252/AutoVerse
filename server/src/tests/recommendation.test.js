import { describe, expect, it } from 'vitest';
import { rankRecommendations, scoreVehicle } from '../services/recommendationService.js';

const mockVehicles = [
  {
    _id: 'ev-suv',
    model: 'Nexon EV',
    price: 1699000,
    bodyType: 'SUV',
    fuelType: 'Electric',
    ratingAverage: 4.5,
    specifications: {
      horsepower: 145,
      torqueNm: 215,
      transmission: 'Single-Speed',
      drivetrain: 'FWD',
      electricRangeKm: 465,
      seatingCapacity: 5,
      bootSpaceLiters: 350,
      safetyRating: 5,
    },
    features: {
      safety: ['6 Airbags', '360° Camera'],
      technology: ['12.3-inch Touchscreen', 'Connected Car'],
      comfort: ['Panoramic Sunroof', 'Ventilated Front Seats'],
    },
  },
  {
    _id: 'sports-coupe',
    model: '911 Carrera',
    price: 19800000,
    bodyType: 'Sports',
    fuelType: 'Petrol',
    ratingAverage: 4.9,
    specifications: {
      horsepower: 394,
      torqueNm: 450,
      transmission: 'DCT',
      drivetrain: 'RWD',
      accelerationSec: 4.1,
      mileageKmpl: 9.8,
      seatingCapacity: 4,
      bootSpaceLiters: 135,
      safetyRating: null,
    },
    features: {
      safety: ['6 Airbags'],
      technology: ['10.9-inch PCM'],
      comfort: ['Dual-Zone Climate'],
    },
  },
  {
    _id: 'family-muv',
    model: 'Innova Hycross',
    price: 3130000,
    bodyType: 'MUV',
    fuelType: 'Hybrid',
    ratingAverage: 4.7,
    specifications: {
      horsepower: 184,
      torqueNm: 206,
      transmission: 'CVT',
      drivetrain: 'FWD',
      mileageKmpl: 23.2,
      seatingCapacity: 7,
      bootSpaceLiters: 300,
      safetyRating: 5,
    },
    features: {
      safety: ['6 Airbags', 'Toyota Safety Sense ADAS'],
      technology: ['10.1-inch Touchscreen', 'Connected Car Tech'],
      comfort: ['Panoramic Sunroof', 'Ventilated Seats'],
    },
  },
];

describe('Rule-Based Recommendation Engine', () => {
  it('scores an EV SUV highest for urban electric buyer under 20 Lakh', () => {
    const ranked = rankRecommendations(mockVehicles, {
      budgetMax: 2000000,
      bodyTypes: ['SUV'],
      fuelTypes: ['Electric'],
      minSeats: 5,
      drivingStyle: 'city',
      priorities: ['safety', 'efficiency'],
    });

    expect(ranked[0].vehicle._id).toBe('ev-suv');
    expect(ranked[0].matchPercentage).toBeGreaterThanOrEqual(85);
    expect(ranked[0].reasons.length).toBeGreaterThan(0);
    expect(ranked[ranked.length - 1].vehicle._id).toBe('sports-coupe');
    expect(ranked[ranked.length - 1].tradeOffs.length).toBeGreaterThan(0);
  });

  it('scores 7-seat hybrid MUV highest for large family priority', () => {
    const ranked = rankRecommendations(mockVehicles, {
      budgetMax: 3500000,
      bodyTypes: ['MUV'],
      fuelTypes: ['Hybrid'],
      minSeats: 7,
      drivingStyle: 'family',
      priorities: ['safety', 'efficiency'],
    });

    expect(ranked[0].vehicle._id).toBe('family-muv');
    expect(ranked[0].matchPercentage).toBeGreaterThanOrEqual(85);
  });

  it('returns transparent reasons and trade-offs when vehicle exceeds budget', () => {
    const result = scoreVehicle(mockVehicles[1], {
      budgetMax: 2500000,
      drivingStyle: 'performance',
    });

    expect(result.tradeOffs.some((t) => /budget/i.test(t))).toBe(true);
    expect(result.reasons.some((r) => /0–100|output/i.test(r))).toBe(true);
    expect(result.matchPercentage).toBeGreaterThan(0);
    expect(result.matchPercentage).toBeLessThan(100);
  });
});
