import path from 'path';

import { CONTENT_TYPES } from '../site/constants.mjs';

// Paths are built from fixed parts in one path.join so that Turbopack can tell which folder is read and does not
// trace the whole project into the server bundle.
export function getContentDirectory({ type, slug }) {
  if (type === CONTENT_TYPES.POST) {
    return path.join(process.cwd(), 'content', 'posts', slug);
  }
  if (type === CONTENT_TYPES.GUIDE) {
    return path.join(process.cwd(), 'content', 'guides', slug);
  }
  throw new Error(
    `getContentDirectory got an invalid parameter type: "${type}", expected one of ${Object.keys(CONTENT_TYPES).join(', ')}`
  );
}

export function getContentFilePath({ type, slug, fileName }) {
  if (type === CONTENT_TYPES.POST) {
    return fileName === 'meta.json'
      ? path.join(process.cwd(), 'content', 'posts', slug, 'meta.json')
      : path.join(process.cwd(), 'content', 'posts', slug, 'body.mdx');
  }
  if (type === CONTENT_TYPES.GUIDE) {
    return fileName === 'meta.json'
      ? path.join(process.cwd(), 'content', 'guides', slug, 'meta.json')
      : path.join(process.cwd(), 'content', 'guides', slug, 'body.mdx');
  }
  throw new Error(
    `getContentFilePath got an invalid parameter type: "${type}", expected one of ${Object.keys(CONTENT_TYPES).join(', ')}`
  );
}
