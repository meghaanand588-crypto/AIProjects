import { TestCaseRow } from './provider';

function escapeCsv(value: string): string {
  const text = String(value ?? '').replace(/\r?\n/g, '\r\n');
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function toCsv(rows: TestCaseRow[]): string {
  const header = ['Test ID', 'Summary', 'Preconditions', 'Steps', 'Expected Result', 'Priority', 'Type'];
  const values = rows.map(row => [row.testId, row.summary, row.preconditions, row.steps, row.expectedResult, row.priority, row.type]);
  return [header, ...values].map(row => row.map(escapeCsv).join(',')).join('\r\n');
}
