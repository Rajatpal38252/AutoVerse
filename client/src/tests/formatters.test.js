import { describe, expect, it } from 'vitest';
import { formatINR, formatLakhs, formatSpec, getApiErrorMessage } from '../utils/formatters';

describe('Formatter Utilities', () => {
  it('formats INR prices correctly', () => {
    expect(formatINR(1500000)).toBe('₹15,00,000');
    expect(formatINR(null)).toBe('N/A');
  });

  it('formats lakhs and crores compactly', () => {
    expect(formatLakhs(2500000)).toBe('₹25.00 Lakh');
    expect(formatLakhs(14200000)).toBe('₹1.42 Cr');
    expect(formatLakhs(undefined)).toBe('N/A');
  });

  it('handles missing specifications gracefully', () => {
    expect(formatSpec(250, 'bhp')).toBe('250 bhp');
    expect(formatSpec(null, 'km/l')).toBe('N/A');
    expect(formatSpec('', 'cc')).toBe('N/A');
  });

  it('extracts API error messages cleanly', () => {
    const errWithList = { response: { data: { errors: [{ message: 'Email invalid' }, { message: 'Password weak' }] } } };
    expect(getApiErrorMessage(errWithList)).toBe('Email invalid. Password weak');
    expect(getApiErrorMessage({ response: { data: { message: 'Forbidden' } } })).toBe('Forbidden');
  });
});
