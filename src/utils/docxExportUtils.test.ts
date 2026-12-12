import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  computeCrc32,
  generateDocxBytesFromHtml,
  normalizeDocxFilename,
} from './docxExportUtils';

function parseZipEntries(zipBytes: Uint8Array): Map<string, Uint8Array> {
  const view = new DataView(zipBytes.buffer, zipBytes.byteOffset, zipBytes.byteLength);
  const decoder = new TextDecoder();
  const entries = new Map<string, Uint8Array>();

  // Locate End of Central Directory (0x06054b50) near tail
  let eocdOffset = -1;
  for (let i = zipBytes.length - 22; i >= Math.max(0, zipBytes.length - 65557); i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  assert.ok(eocdOffset >= 0, 'EOCD record must exist in ZIP archive');

  const totalEntries = view.getUint16(eocdOffset + 10, true);
  let cdOffset = view.getUint32(eocdOffset + 16, true);

  for (let i = 0; i < totalEntries; i++) {
    assert.equal(view.getUint32(cdOffset, true), 0x02014b50, 'Central directory header signature mismatch');
    const crc = view.getUint32(cdOffset + 16, true);
    const compSize = view.getUint32(cdOffset + 20, true);
    const nameLen = view.getUint16(cdOffset + 28, true);
    const extraLen = view.getUint16(cdOffset + 30, true);
    const commentLen = view.getUint16(cdOffset + 32, true);
    const localOffset = view.getUint32(cdOffset + 42, true);

    const name = decoder.decode(zipBytes.subarray(cdOffset + 46, cdOffset + 46 + nameLen));
    assert.equal(view.getUint32(localOffset, true), 0x04034b50, `Local header mismatch for ${name}`);

    const localNameLen = view.getUint16(localOffset + 26, true);
    const localExtraLen = view.getUint16(localOffset + 28, true);
    const dataStart = localOffset + 30 + localNameLen + localExtraLen;
    const payload = zipBytes.subarray(dataStart, dataStart + compSize);

    assert.equal(computeCrc32(payload), crc, `CRC-32 mismatch for ${name}`);
    entries.set(name, payload);

    cdOffset += 46 + nameLen + extraLen + commentLen;
  }

  return entries;
}

describe('docxExportUtils OOXML generation', () => {
  it('generates a valid PK-ZIP OOXML .docx containing required parts, Arabic RTL markers, and tables', () => {
    const html = `
      <html dir="rtl">
        <body dir="rtl">
          <table class="header-table" dir="rtl">
            <tr>
              <td style="text-align: right;"><strong>مديرية التربية:</strong> الجزائر وسط</td>
              <td style="text-align: left;"><strong>السنة الدراسية:</strong> 2026/2027</td>
            </tr>
          </table>
          <h1>سند طلب تموين المخبر</h1>
          <table class="data-table" dir="rtl">
            <thead>
              <tr><th>الرقم</th><th>المادة &amp; الكمية</th><th>ملاحظات</th></tr>
            </thead>
            <tbody>
              <tr><td>1</td><td>حمض الكلور HCl &lt;37%&gt;</td><td>مطابق</td></tr>
            </tbody>
          </table>
        </body>
      </html>
    `;

    const bytes = generateDocxBytesFromHtml(html, { orientation: 'landscape', title: 'سند طلب' });
    // PK\x03\x04 ZIP magic header
    assert.equal(bytes[0], 0x50);
    assert.equal(bytes[1], 0x4b);
    assert.equal(bytes[2], 0x03);
    assert.equal(bytes[3], 0x04);

    const entries = parseZipEntries(bytes);
    for (const part of [
      '[Content_Types].xml',
      '_rels/.rels',
      'word/_rels/document.xml.rels',
      'word/styles.xml',
      'word/document.xml',
    ]) {
      assert.ok(entries.has(part), `Expected OOXML part ${part} to exist`);
    }

    const decoder = new TextDecoder();
    const docXml = decoder.decode(entries.get('word/document.xml'));
    assert.ok(docXml.includes('<w:bidi/>'));
    assert.ok(docXml.includes('<w:bidiVisual/>'));
    assert.ok(docXml.includes('<w:rtl/>'));
    assert.ok(docXml.includes('w:orient="landscape"'));
    assert.ok(docXml.includes('حمض الكلور HCl &lt;37%&gt;'));
    assert.ok(docXml.includes('المادة &amp; الكمية'));
    assert.ok(docXml.includes('<w:tblHeader/>'));
  });

  it('normalizes legacy .doc extensions and unsafe filename characters to .docx', () => {
    assert.equal(normalizeDocxFilename('تقرير_يومي.doc'), 'تقرير_يومي.docx');
    assert.equal(normalizeDocxFilename('سند/طلب:2026'), 'سند_طلب_2026.docx');
    assert.equal(normalizeDocxFilename('inventory_report.docx'), 'inventory_report.docx');
  });
});
