import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { getApps, initializeApp } from 'firebase-admin/app';
import { getStorage } from 'firebase-admin/storage';

/**
 * Restores all official bulletin PDFs from education.gov.dz directly into
 * Firebase Cloud Storage under `wp-content/uploads/...`, skipping objects
 * that already exist in the bucket.
 *
 * Prerequisites:
 *   1. Authenticate Google Cloud ADC (`gcloud auth application-default login`)
 *      or set `GOOGLE_APPLICATION_CREDENTIALS=/path/to/serviceAccountKey.json`.
 *   2. Run from a machine with outbound network access to `education.gov.dz`:
 *      `node scripts/mirrorBulletinsToCloud.mjs`
 */

const configPath = resolve(process.cwd(), 'firebase-applet-config.json');
const firebaseConfig = JSON.parse(readFileSync(configPath, 'utf8'));
const projectId = firebaseConfig.projectId || 'education-dz-lab';
const storageBucket = firebaseConfig.storageBucket || `${projectId}.firebasestorage.app`;

if (!getApps().length) {
  initializeApp({ projectId, storageBucket });
}

const bucket = getStorage().bucket(storageBucket);

const dataFileText = readFileSync(
  resolve(process.cwd(), 'src/data/officialBulletinData.ts'),
  'utf8'
);
const entryRegex = /'(\d{4}-\d{2})':\s*'(https:\/\/www\.education\.gov\.dz\/wp-content\/uploads\/[^']+)'/g;

const entries = [];
let match;
while ((match = entryRegex.exec(dataFileText)) !== null) {
  entries.push({ id: match[1], originUrl: match[2] });
}

if (entries.length === 0) {
  console.error('No bulletin URLs parsed from src/data/officialBulletinData.ts');
  process.exit(1);
}

function toWpContentPath(url) {
  const pathname = new URL(url).pathname;
  const idx = pathname.indexOf('/wp-content/');
  return decodeURIComponent(pathname.slice(idx + 1));
}

function hasPdfMagic(buf) {
  return buf.subarray(0, 1024).includes('%PDF-');
}

async function main() {
  console.log(`Bucket: gs://${storageBucket}`);
  console.log(`Found ${entries.length} official bulletin entries to verify/restore under wp-content/`);

  let uploaded = 0;
  let skipped = 0;
  let failed = 0;

  for (let i = 0; i < entries.length; i++) {
    const { id, originUrl } = entries[i];
    const wpPath = toWpContentPath(originUrl);
    const file = bucket.file(wpPath);

    try {
      const [exists] = await file.exists();
      if (exists) {
        skipped++;
        continue;
      }

      const resp = await fetch(originUrl, {
        headers: { 'User-Agent': 'LabEducationDZ-CloudMirror/1.0' },
        signal: AbortSignal.timeout(30_000),
      });

      if (!resp.ok) {
        throw new Error(`HTTP ${resp.status}`);
      }

      const buffer = Buffer.from(await resp.arrayBuffer());
      if (!hasPdfMagic(buffer)) {
        throw new Error('Response is not a valid PDF (%PDF- header missing)');
      }

      await file.save(buffer, {
        contentType: 'application/pdf',
        resumable: false,
        metadata: {
          cacheControl: 'public, max-age=31536000',
          metadata: {
            editionId: id,
            sourceOrigin: originUrl,
          },
        },
      });

      uploaded++;
      console.log(`[${i + 1}/${entries.length}] Uploaded ${wpPath} (${Math.round(buffer.byteLength / 1024)} KB)`);
    } catch (err) {
      failed++;
      console.error(`[${i + 1}/${entries.length}] Failed ${id} (${wpPath}): ${err.message}`);
    }
  }

  console.log(`\nSummary -> Uploaded: ${uploaded}, Already in wp-content: ${skipped}, Failed: ${failed}`);
  if (failed > 0) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
