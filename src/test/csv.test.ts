import test from 'node:test';
import assert from 'node:assert/strict';
import { toCsv } from '../csv';

test('toCsv escapes commas and quotes', () => {
  const csv = toCsv([{ testId: 'TC-1', summary: 'Login, access', preconditions: 'Use "valid" account', steps: '1. Open\n2. Login', expectedResult: 'Success', priority: 'High', type: 'Functional' }]);
  assert.match(csv, /"Login, access"/);
  assert.match(csv, /"Use ""valid"" account"/);
  assert.match(csv, /"1\. Open\r\n2\. Login"/);
});
