import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  WebImageSearchResult,
  dedupeAndRankWebImages,
  expandEquipmentWebSearchQueries,
  expandGlasswareWebSearchQueries,
  isBlockedIpOrHost,
  isPreferredRasterImageCandidate,
  validateSafeExternalImageUrl,
} from './webImageSearchUtils';

describe('webImageSearchUtils', () => {
  it('blocks private, loopback, link-local, metadata, and malformed hosts against SSRF', () => {
    const blockedHosts = [
      '',
      'localhost',
      'sub.localhost',
      'mybox.local',
      'metadata.google.internal',
      '127.0.0.1',
      '10.0.0.1',
      '172.16.5.4',
      '172.31.255.1',
      '192.168.1.1',
      '169.254.169.254',
      '100.64.0.1',
      '0.0.0.0',
      '::1',
      '[::1]',
      'fc00::1',
      'fe80::1',
      '::ffff:127.0.0.1',
      '::ffff:7f00:1',
      '::ffff:a9fe:a9fe',
      'intranet',
      '2130706433',
    ];

    for (const host of blockedHosts) {
      assert.equal(isBlockedIpOrHost(host), true, `Expected ${host} to be blocked`);
    }

    const allowedHosts = [
      'commons.wikimedia.org',
      'upload.wikimedia.org',
      '198.35.26.96',
      '91.198.174.192',
    ];

    for (const host of allowedHosts) {
      assert.equal(isBlockedIpOrHost(host), false, `Expected ${host} to be allowed`);
    }
  });

  it('validates external image URLs strictly and rejects non-HTTP or embedded credentials', () => {
    const valid = validateSafeExternalImageUrl('https://commons.wikimedia.org/wiki/File:Beaker.jpg');
    assert.equal(valid.hostname, 'commons.wikimedia.org');

    assert.throws(() => validateSafeExternalImageUrl('file:///etc/passwd'));
    assert.throws(() => validateSafeExternalImageUrl('javascript:alert(1)'));
    assert.throws(() => validateSafeExternalImageUrl('https://user:pass@commons.wikimedia.org/a.jpg'));
    assert.throws(() => validateSafeExternalImageUrl('http://169.254.169.254/latest/meta-data/'));
    assert.throws(() => validateSafeExternalImageUrl('https://127.0.0.1/test.png'));
  });

  it('expands Arabic and French glassware names into focused scientific search queries', () => {
    const q1 = expandGlasswareWebSearchQueries('مكثف غراهام الحلزوني');
    assert.ok(q1.some((q) => /Graham condenser/i.test(q)));

    const q2 = expandGlasswareWebSearchQueries('أنبوب تيل');
    assert.ok(q2.some((q) => /Thiele tube/i.test(q)));

    const q3 = expandGlasswareWebSearchQueries('حوجلة ثلاثية الأعناق');
    assert.ok(q3.some((q) => /three neck round bottom flask/i.test(q)));

    const q4 = expandGlasswareWebSearchQueries('قمع فصل');
    assert.ok(q4.some((q) => /separatory funnel/i.test(q)));

    assert.deepEqual(expandGlasswareWebSearchQueries('   '), []);
  });

  it('expands general laboratory equipment queries across physics, chemistry, biology, and safety', () => {
    const microscope = expandEquipmentWebSearchQueries('مجهر ضوئي', '', 'optics');
    assert.ok(microscope.some((q) => /microscope/i.test(q)));
    assert.ok(!microscope.some((q) => /glassware/i.test(q)));

    const scope = expandEquipmentWebSearchQueries('راسم الاهتزاز المهبطي', '', 'tech');
    assert.ok(scope.some((q) => /oscilloscope/i.test(q)));

    const scale = expandEquipmentWebSearchQueries('ميزان إلكتروني حساس', '', 'measurement');
    assert.ok(scale.some((q) => /balance/i.test(q)));

    const skeleton = expandEquipmentWebSearchQueries('هيكل عظمي تشريحي', '', 'biology');
    assert.ok(skeleton.some((q) => /skeleton/i.test(q)));
  });

  it('filters out non-raster or tiny image candidates and accepts valid lab raster photos', () => {
    assert.equal(
      isPreferredRasterImageCandidate({
        url: 'https://upload.wikimedia.org/beaker.svg',
        mimeType: 'image/svg+xml',
      }),
      false
    );
    assert.equal(
      isPreferredRasterImageCandidate({
        url: 'https://upload.wikimedia.org/doc.pdf',
        mimeType: 'application/pdf',
      }),
      false
    );
    assert.equal(
      isPreferredRasterImageCandidate({
        url: 'https://upload.wikimedia.org/tiny.jpg',
        mimeType: 'image/jpeg',
        width: 48,
        height: 48,
      }),
      false
    );
    assert.equal(
      isPreferredRasterImageCandidate({
        url: 'https://upload.wikimedia.org/beaker.jpg',
        mimeType: 'image/jpeg',
        width: 640,
        height: 480,
      }),
      true
    );
  });

  it('deduplicates query-variant URLs, cleans Wikimedia titles, and prioritizes Wikipedia/Wikimedia', () => {
    const input: WebImageSearchResult[] = [
      {
        id: 'ov1',
        title: 'Graham condenser',
        thumbUrl: 'https://cdn.example.org/graham.jpg',
        fullUrl: 'https://cdn.example.org/graham.jpg',
        sourceName: 'Openverse',
        mimeType: 'image/jpeg',
        width: 500,
        height: 400,
      },
      {
        id: 'wp1',
        title: 'File:Graham_condenser.png',
        thumbUrl: 'https://upload.wikimedia.org/Graham_condenser.png?width=300',
        fullUrl: 'https://upload.wikimedia.org/Graham_condenser.png',
        sourceName: 'Wikipedia',
        mimeType: 'image/png',
        width: 800,
        height: 600,
      },
      {
        id: 'wc-dup',
        title: 'File:Graham_condenser.png',
        thumbUrl: 'https://upload.wikimedia.org/Graham_condenser.png?width=600',
        fullUrl: 'https://upload.wikimedia.org/Graham_condenser.png?download=1',
        sourceName: 'Wikimedia Commons',
        mimeType: 'image/png',
        width: 800,
        height: 600,
      },
      {
        id: 'bad-svg',
        title: 'Diagram.svg',
        thumbUrl: 'https://upload.wikimedia.org/Diagram.svg',
        fullUrl: 'https://upload.wikimedia.org/Diagram.svg',
        sourceName: 'Wikimedia Commons',
        mimeType: 'image/svg+xml',
      },
    ];

    const ranked = dedupeAndRankWebImages(input, 10);
    assert.equal(ranked.length, 2);
    assert.equal(ranked[0].id, 'wp1');
    assert.equal(ranked[0].title, 'Graham_condenser');
    assert.equal(ranked[1].id, 'ov1');
  });
});
