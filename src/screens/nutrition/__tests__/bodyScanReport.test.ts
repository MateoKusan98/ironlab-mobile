import { bodyFatRating, compositionSegments, BodyScanReport } from '../scan-result/bodyScanReport';

describe('bodyFatRating', () => {
  it('rates the same 20% differently for women and men', () => {
    expect(bodyFatRating(20, true).label).toBe('Athletic');
    expect(bodyFatRating(20, false).label).toBe('Average');
  });

  it('puts a band boundary in the upper band (14% male is Fitness, not Athletic)', () => {
    expect(bodyFatRating(13.9, false).label).toBe('Athletic');
    expect(bodyFatRating(14, false).label).toBe('Fitness');
  });

  it('falls through to Obese above the last band', () => {
    expect(bodyFatRating(25, false).label).toBe('Obese');
    expect(bodyFatRating(32, true).label).toBe('Obese');
  });
});

describe('compositionSegments', () => {
  it('never draws a negative "other lean" segment when water + fat exceed 100', () => {
    const report = { bodyWaterPercentage: 70, bodyFatPercentage: 35 } as BodyScanReport;
    expect(compositionSegments(report).leanOther).toBe(0);
  });
});
