import fs from 'fs';
import path from 'path';

import { CONTENT_TYPES } from '../site/constants.mjs';

/**
 * Get all content slugs
 */
export function getAllContentSlugs({ type }) {
  if (type === CONTENT_TYPES.POST) {
    return fs
      .readdirSync(path.join(process.cwd(), 'content', 'posts'), { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name);
  }
  if (type === CONTENT_TYPES.GUIDE) {
    return fs
      .readdirSync(path.join(process.cwd(), 'content', 'guides'), { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name);
  }
  throw new Error(
    `getAllContentSlugs got an invalid parameter type: "${type}", expected one of ${Object.keys(CONTENT_TYPES).join(', ')}`
  );
}
