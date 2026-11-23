import fs from 'fs';

import { getContentFilePath } from './getContentDirectory.mjs';

export function getContentMdxSource({ type, slug }) {
  const mdxPath = getContentFilePath({ type, slug, fileName: 'body.mdx' });

  if (!fs.existsSync(mdxPath)) {
    throw new Error(`No body.mdx found for content: ${slug}`);
  }

  return fs.readFileSync(mdxPath, 'utf-8');
}
