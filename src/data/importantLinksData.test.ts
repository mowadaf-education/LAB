import test from 'node:test';
import assert from 'node:assert/strict';
import {
  IMPORTANT_LINK_CATEGORIES,
  extractCleanDomain,
  filterImportantLinkCategories,
  normalizeLinkSearchText,
} from './importantLinksData';

test('IMPORTANT_LINK_CATEGORIES includes all three expected categories without duplicate IDs or invalid URLs', () => {
  assert.deepEqual(
    IMPORTANT_LINK_CATEGORIES.map((c) => c.id),
    ['national_institutions', 'ministries', 'national_education']
  );

  const allLinks = IMPORTANT_LINK_CATEGORIES.flatMap((c) => c.links);
  assert.equal(allLinks.length, 48);

  const ids = new Set<string>();
  for (const link of allLinks) {
    assert.ok(!ids.has(link.id), `Duplicate link id: ${link.id}`);
    ids.add(link.id);
    assert.match(link.href, /^https?:\/\/.+/i);
    assert.ok(link.title.trim().length > 0);
    assert.ok(link.domain.trim().length > 0);
  }
});

test('IMPORTANT_LINK_CATEGORIES preserves key national education portals and newly added directories', () => {
  const edu = IMPORTANT_LINK_CATEGORIES.find((c) => c.id === 'national_education');
  assert.ok(edu);
  const eduDomains = new Set(edu.links.map((l) => l.domain));
  for (const expected of [
    'education.gov.dz',
    'mowadaf.education.dz',
    'tawdif.education.dz',
    'infpe.edu.dz',
    'inre.dz',
    'cndp.dz',
    'cniipdtice.dz',
    'cnplet.dz',
    'onps.dz',
    'onefd.edu.dz',
    'onec.dz',
  ]) {
    assert.ok(eduDomains.has(expected), `Missing education domain: ${expected}`);
  }
});

test('extractCleanDomain strips scheme and www prefix cleanly', () => {
  assert.equal(extractCleanDomain('http://www.el-mouradia.dz'), 'el-mouradia.dz');
  assert.equal(extractCleanDomain('https://education.gov.dz/'), 'education.gov.dz');
  assert.equal(extractCleanDomain('https://www.onps.dz'), 'onps.dz');
});

test('filterImportantLinkCategories filters by category and Arabic/domain search queries', () => {
  const onlyMinistries = filterImportantLinkCategories(
    IMPORTANT_LINK_CATEGORIES,
    'ministries',
    ''
  );
  assert.equal(onlyMinistries.length, 1);
  assert.equal(onlyMinistries[0].links.length, 27);

  // Normalized Arabic search (التربيه -> التربية, الرئاسه -> رئاسة)
  assert.equal(normalizeLinkSearchText('التربيه'), 'التربيه');
  const arabicMatch = filterImportantLinkCategories(IMPORTANT_LINK_CATEGORIES, 'all', 'التربيه');
  const matchedTitles = arabicMatch.flatMap((c) => c.links.map((l) => l.title));
  assert.ok(matchedTitles.some((t) => t.includes('المعهد الوطني للبحث في التربية')));

  // Domain search
  const domainMatch = filterImportantLinkCategories(IMPORTANT_LINK_CATEGORIES, 'all', 'mjustice.dz');
  assert.equal(domainMatch.length, 1);
  assert.equal(domainMatch[0].links[0].id, 'mjustice');

  // Empty results
  const none = filterImportantLinkCategories(IMPORTANT_LINK_CATEGORIES, 'all', 'nonexistent-site-xyz');
  assert.equal(none.length, 0);
});
