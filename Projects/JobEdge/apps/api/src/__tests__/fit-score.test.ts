import { describe, it, expect } from 'vitest';
import { computeWeightedScore, validateScores } from '../services/fit-score.service';

describe('computeWeightedScore', () => {
  it('applies correct weights (40/30/20/10)', () => {
    expect(computeWeightedScore(100, 100, 100, 100)).toBe(100);
    expect(computeWeightedScore(0, 0, 0, 0)).toBe(0);
  });

  it('weighs skills at 40%', () => {
    // Only skills score is non-zero
    expect(computeWeightedScore(100, 0, 0, 0)).toBe(40);
  });

  it('weighs experience at 30%', () => {
    expect(computeWeightedScore(0, 100, 0, 0)).toBe(30);
  });

  it('weighs culture at 20%', () => {
    expect(computeWeightedScore(0, 0, 100, 0)).toBe(20);
  });

  it('weighs compensation at 10%', () => {
    expect(computeWeightedScore(0, 0, 0, 100)).toBe(10);
  });

  it('rounds to nearest integer', () => {
    // 75*0.4 + 80*0.3 + 70*0.2 + 60*0.1 = 30+24+14+6 = 74
    expect(computeWeightedScore(75, 80, 70, 60)).toBe(74);
  });

  it('handles a typical strong candidate', () => {
    // 90*0.4 + 85*0.3 + 80*0.2 + 70*0.1 = 36+25.5+16+7 = 84.5 → 85
    expect(computeWeightedScore(90, 85, 80, 70)).toBe(85);
  });

  it('handles a weak fit', () => {
    // 30*0.4 + 20*0.3 + 40*0.2 + 50*0.1 = 12+6+8+5 = 31
    expect(computeWeightedScore(30, 20, 40, 50)).toBe(31);
  });
});

describe('validateScores', () => {
  it('clamps scores to 0-100', () => {
    const result = validateScores({
      skillsScore: 150,
      experienceScore: -10,
      cultureScore: 50,
      compensationScore: 200,
      overallScore: 999,
    });
    expect(result.skillsScore).toBe(100);
    expect(result.experienceScore).toBe(0);
    expect(result.cultureScore).toBe(50);
    expect(result.compensationScore).toBe(100);
  });

  it('always recomputes overallScore from weights (ignores Claude-provided value)', () => {
    const result = validateScores({
      skillsScore: 80,
      experienceScore: 70,
      cultureScore: 60,
      compensationScore: 50,
      overallScore: 0, // wrong value from Claude
    });
    // 80*0.4 + 70*0.3 + 60*0.2 + 50*0.1 = 32+21+12+5 = 70
    expect(result.overallScore).toBe(70);
  });

  it('returns exact values when already within bounds', () => {
    const input = {
      skillsScore: 85,
      experienceScore: 75,
      cultureScore: 65,
      compensationScore: 55,
      overallScore: 75,
    };
    const result = validateScores(input);
    expect(result.skillsScore).toBe(85);
    expect(result.experienceScore).toBe(75);
    expect(result.cultureScore).toBe(65);
    expect(result.compensationScore).toBe(55);
    // 85*0.4 + 75*0.3 + 65*0.2 + 55*0.1 = 34+22.5+13+5.5 = 75
    expect(result.overallScore).toBe(75);
  });

  it('handles all zeros', () => {
    const result = validateScores({
      skillsScore: 0,
      experienceScore: 0,
      cultureScore: 0,
      compensationScore: 0,
      overallScore: 0,
    });
    expect(result.overallScore).toBe(0);
  });

  it('handles all 100s', () => {
    const result = validateScores({
      skillsScore: 100,
      experienceScore: 100,
      cultureScore: 100,
      compensationScore: 100,
      overallScore: 100,
    });
    expect(result.overallScore).toBe(100);
  });
});
