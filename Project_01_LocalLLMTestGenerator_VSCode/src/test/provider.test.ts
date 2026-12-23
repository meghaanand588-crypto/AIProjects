import test from 'node:test';
import assert from 'node:assert/strict';
import { buildPrompt, parseTestCases } from '../provider';

test('buildPrompt includes Jira ID and generation controls', () => {
  const prompt = buildPrompt('Login should accept valid users', 'QA-42', {
    coverage: 'both', testCount: 12, style: 'detailed', includeEdgeCases: true
  });
  assert.match(prompt, /QA-42/);
  assert.match(prompt, /Maximum test count: 12/);
  assert.match(prompt, /Include edge cases: yes/);
});

test('parseTestCases extracts array and normalizes missing fields', () => {
  const rows = parseTestCases('```json\n[{"testId":"TC-1","summary":"Valid login"}]\n```');
  assert.equal(rows.length, 1);
  assert.equal(rows[0].testId, 'TC-1');
  assert.equal(rows[0].summary, 'Valid login');
  assert.equal(rows[0].priority, 'Medium');
});
