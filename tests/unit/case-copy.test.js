import { expect, it } from 'vitest';
import { CHARGES, JAIL_MESSAGES, QUESTIONS, SINCERE_ENDING, VERDICT } from '../../src/content/case-copy.js';

it('locks all response paths and the ending', () => {
  expect(QUESTIONS.iceCream.responses.obviously).toBe('Confidence detected. Evidence not detected.');
  expect(QUESTIONS.reels.responses.love).toBe('Accurate. Complaint withdrawn.');
  expect(QUESTIONS.bandariya.responses.absolutely).toBe('Case closed early.');
  expect(JAIL_MESSAGES).toHaveLength(3);
  expect(JSON.stringify(CHARGES)).not.toContain('Anamika');
  expect(SINCERE_ENDING.message).toContain('Anamika, jokes apart');
  expect(SINCERE_ENDING.close).toBe('THE CASE IS CLOSED. THE FRIENDSHIP IS NOT.');
  expect(VERDICT.heading).toBe('GUILTY ON ALL COUNTS');
});
