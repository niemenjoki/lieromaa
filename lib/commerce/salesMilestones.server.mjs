import fs from 'node:fs';
import path from 'node:path';
import 'server-only';

import { parseSalesMilestonesSnapshot } from './salesMilestones.mjs';

export const SALES_MILESTONES_FILE = path.join(
  process.cwd(),
  'generated',
  'commerce',
  'sales-milestones.json'
);

// The file path is written out in full so that Turbopack traces only this file, not the whole project.
function readGeneratedSalesMilestones() {
  return fs.readFileSync(
    path.join(process.cwd(), 'generated', 'commerce', 'sales-milestones.json'),
    'utf8'
  );
}

export function readSalesMilestonesSnapshot({
  readFile = readGeneratedSalesMilestones,
} = {}) {
  try {
    const value = JSON.parse(readFile());
    return parseSalesMilestonesSnapshot(value);
  } catch {
    return null;
  }
}
