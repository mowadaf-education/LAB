import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALGERIAN_BULLETIN_MONTHS,
  BULLETIN_PDF_URL_MAP,
  BULLETIN_YEARS,
  OFFICIAL_BULLETIN_SPECIAL_DOCUMENTS,
  OFFICIAL_BULLETIN_YEARS,
  filterBulletinYearGroups,
  filterSpecialBulletinDocuments,
  getBulletinFileName,
  getBulletinSummaryStats,
} from './officialBulletinData';

test('officialBulletinData covers 2003..2026 descending with all 182 verified PDF links', () => {
  assert.equal(ALGERIAN_BULLETIN_MONTHS.length, 12);
  assert.equal(BULLETIN_YEARS.length, 24);
  assert.equal(BULLETIN_YEARS[0], 2026);
  assert.equal(BULLETIN_YEARS[BULLETIN_YEARS.length - 1], 2003);
  assert.equal(Object.keys(BULLETIN_PDF_URL_MAP).length, 182);

  const stats = getBulletinSummaryStats();
  assert.equal(stats.yearsCount, 24);
  assert.equal(stats.totalSlots, 288);
  assert.equal(stats.availableCount, 182);
  assert.equal(stats.unavailableCount, 106);

  for (const [key, url] of Object.entries(BULLETIN_PDF_URL_MAP)) {
    assert.match(key, /^\d{4}-(0[1-9]|1[0-2])$/);
    assert.match(url, /^https:\/\/www\.education\.gov\.dz\/wp-content\/uploads\/.+\.pdf$/i);
    assert.ok(!url.includes('…'), `Truncated ellipsis found in URL for ${key}`);
  }
});

test('officialBulletinData includes القانون التوجيهي للتربية الوطنية in special documents', () => {
  const lawDoc = OFFICIAL_BULLETIN_SPECIAL_DOCUMENTS.find(
    (doc) => doc.id === 'loi-orientation-08-04'
  );
  assert.ok(lawDoc);
  assert.equal(lawDoc.title, 'القانون التوجيهي للتربية الوطنية');
  assert.equal(
    lawDoc.pdfUrl,
    'https://www.education.gov.dz/wp-content/uploads/2025/04/القانون-التوجيهي-للتربية-الوطنية.pdf'
  );

  assert.equal(
    filterSpecialBulletinDocuments(OFFICIAL_BULLETIN_SPECIAL_DOCUMENTS, {
      searchQuery: 'التوجيهي',
    }).length,
    1
  );
  assert.equal(
    filterSpecialBulletinDocuments(OFFICIAL_BULLETIN_SPECIAL_DOCUMENTS, {
      availability: 'unavailable',
    }).length,
    0
  );
  assert.equal(
    filterSpecialBulletinDocuments(OFFICIAL_BULLETIN_SPECIAL_DOCUMENTS, {
      selectedYear: 2025,
    }).length,
    0
  );
});

test('officialBulletinData assigns specific PDF URLs to exact (year, month) editions', () => {
  const byYear = new Map(OFFICIAL_BULLETIN_YEARS.map((g) => [g.year, g]));

  assert.equal(byYear.get(2026)?.availableCount, 0);
  assert.equal(byYear.get(2025)?.availableCount, 1);
  assert.equal(
    byYear.get(2025)?.editions.find((e) => e.month === 1)?.pdfUrl,
    'https://www.education.gov.dz/wp-content/uploads/2026/03/BOEN-631_compressed.pdf'
  );
  assert.equal(byYear.get(2024)?.availableCount, 5);
  assert.deepEqual(
    byYear.get(2024)?.editions.filter((e) => e.hasBulletin).map((e) => e.month),
    [1, 3, 6, 9, 11]
  );
  assert.equal(
    byYear.get(2020)?.editions.find((e) => e.month === 2)?.pdfUrl,
    'https://www.education.gov.dz/wp-content/uploads/2025/04/statut-type-prim-moy-sec-ens.sp-et-cantines.pdf'
  );
  assert.equal(
    byYear.get(2003)?.editions.find((e) => e.month === 12)?.pdfUrl,
    'https://www.education.gov.dz/wp-content/uploads/2025/04/474-1.pdf'
  );
  assert.equal(getBulletinFileName('https://www.education.gov.dz/wp-content/uploads/2025/04/%D8%A7%D9%88%D8%AA-2020.pdf'), 'اوت-2020.pdf');
});

test('filterBulletinYearGroups filters cleanly by year, availability, and search query', () => {
  const only2024Available = filterBulletinYearGroups(OFFICIAL_BULLETIN_YEARS, {
    selectedYear: 2024,
    availability: 'available',
  });
  assert.equal(only2024Available.length, 1);
  assert.equal(only2024Available[0].editions.length, 5);

  const byFilename = filterBulletinYearGroups(OFFICIAL_BULLETIN_YEARS, {
    searchQuery: 'BOEN-631',
  });
  assert.equal(byFilename.length, 1);
  assert.equal(byFilename[0].editions[0].id, '2025-01');

  const unavailableOnly = filterBulletinYearGroups(OFFICIAL_BULLETIN_YEARS, {
    availability: 'unavailable',
  });
  const totalFilteredUnavailable = unavailableOnly.reduce((acc, g) => acc + g.editions.length, 0);
  assert.equal(totalFilteredUnavailable, 106);
});
