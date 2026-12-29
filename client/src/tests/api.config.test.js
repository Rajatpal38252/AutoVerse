import { describe, expect, it } from 'vitest';
import { normalizeApiBaseUrl } from '../services/api';

describe('API Base URL Normalization', () => {
  it('appends /api/v1 when given a bare origin', () => {
    expect(normalizeApiBaseUrl('https://autoverse-api.onrender.com')).toBe(
      'https://autoverse-api.onrender.com/api/v1'
    );
  });

  it('strips trailing slashes and preserves /api/v1', () => {
    expect(normalizeApiBaseUrl('https://autoverse-api.onrender.com/api/v1///')).toBe(
      'https://autoverse-api.onrender.com/api/v1'
    );
  });

  it('collapses duplicated /api/v1/api/v1 suffixes', () => {
    expect(normalizeApiBaseUrl('https://autoverse-api.onrender.com/api/v1/api/v1')).toBe(
      'https://autoverse-api.onrender.com/api/v1'
    );
  });

  it('returns empty string for empty input', () => {
    expect(normalizeApiBaseUrl('')).toBe('');
    expect(normalizeApiBaseUrl('   ')).toBe('');
  });
});
