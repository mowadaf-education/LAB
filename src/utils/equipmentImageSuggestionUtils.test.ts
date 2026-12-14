import test from 'node:test';
import assert from 'node:assert/strict';
import {
  findMatchedStudioCatalogEntries,
  markCandidateAsStudioIsolated,
  mergeEquipmentImageSuggestions,
  STUDIO_ISOLATED_LABEL,
} from './equipmentImageSuggestionUtils';

test('findMatchedStudioCatalogEntries matches authentic lab glassware/thermometers and ignores non-matching apparatus', () => {
  const beakerMatches = findMatchedStudioCatalogEntries({ name: 'بيشر مدرج 250 مل' });
  assert.ok(beakerMatches.length > 0);
  assert.equal(beakerMatches[0].imageKey, 'beaker');

  const thermometerMatches = findMatchedStudioCatalogEntries({ name: 'محرار كحولي مخبري' });
  assert.ok(thermometerMatches.some((m) => m.imageKey === 'lab_thermometer'));

  // Non-glassware device must NOT mis-match studio beaker fallback
  const microscopeMatches = findMatchedStudioCatalogEntries({ name: 'مجهر ضوئي ثنائي العينية' });
  assert.equal(microscopeMatches.length, 0);
});

test('mergeEquipmentImageSuggestions prioritizes local studio matches and deduplicates web results', () => {
  const merged = mergeEquipmentImageSuggestions(
    [
      {
        id: 'studio_beaker',
        title: 'بيشر مدرج بيريكس',
        thumbUrl: '/assets/single_beaker.jpg',
        fullUrl: '/assets/single_beaker.jpg',
        sourceName: 'الكتالوج المحلي',
        isBundledStudio: true,
        studioImageKey: 'beaker',
      },
    ],
    [
      {
        id: 'wp1',
        title: 'Optical Microscope',
        thumbUrl: 'https://upload.wikimedia.org/microscope.jpg?w=300',
        fullUrl: 'https://upload.wikimedia.org/microscope.jpg',
        sourceName: 'Wikipedia',
      },
      {
        id: 'wc-dup',
        title: 'Optical Microscope Duplicate',
        thumbUrl: 'https://upload.wikimedia.org/microscope.jpg?w=640',
        fullUrl: 'https://upload.wikimedia.org/microscope.jpg?download=1',
        sourceName: 'Wikimedia Commons',
      },
    ],
    6
  );

  assert.equal(merged.length, 2);
  assert.equal(merged[0].sourceName, 'الكتالوج المحلي');
  assert.equal(merged[1].id, 'wp1');
});

test('markCandidateAsStudioIsolated tags web candidates with isolated studio data URL and Arabic label', () => {
  const studioDataUrl = 'data:image/jpeg;base64,/9j/4AAQSkZJRg==';
  const updated = markCandidateAsStudioIsolated(
    {
      id: 'wp_oscilloscope',
      title: 'Digital Oscilloscope',
      thumbUrl: 'https://upload.wikimedia.org/osc_thumb.jpg',
      fullUrl: 'https://upload.wikimedia.org/osc_full.jpg',
      sourceName: 'Wikipedia',
    },
    studioDataUrl
  );

  assert.equal(updated.thumbUrl, studioDataUrl);
  assert.equal(updated.fullUrl, studioDataUrl);
  assert.equal(updated.isStudioIsolated, true);
  assert.equal(STUDIO_ISOLATED_LABEL, 'صورة مخصصة (معزولة استوديو)');
  assert.equal(updated.studioStyleLabel, STUDIO_ISOLATED_LABEL);
  assert.equal(updated.sourceName, 'Wikipedia');
});
