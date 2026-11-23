import fs from 'fs';

import { CONTENT_TYPES } from '../site/constants.mjs';
import { createContentStructuredData } from '../structuredData/createContentStructuredData.mjs';
import { getContentFilePath } from './getContentDirectory.mjs';

/**
 * Get metadata for a single piece of content
 */
export function getContentMetadata({ type, slug }) {
  if (!Object.values(CONTENT_TYPES).includes(type)) {
    throw new Error(
      `getContentMetadata got an invalid parameter type: "${type}", expected one of ${Object.keys(CONTENT_TYPES).join(', ')}`
    );
  }

  const metadataPath = getContentFilePath({ type, slug, fileName: 'meta.json' });

  if (!fs.existsSync(metadataPath)) {
    throw new Error(`No meta.json found for content: ${slug}`);
  }

  let metadata;
  try {
    const raw = fs.readFileSync(metadataPath, 'utf-8');
    metadata = JSON.parse(raw);
  } catch (err) {
    throw new Error(`Failed to parse meta.json for content: ${slug} - ${err.message}`);
  }

  metadata.slug = slug;
  metadata.structuredData = createContentStructuredData({
    type,
    slug,
    content: metadata,
  });

  return metadata;
}
