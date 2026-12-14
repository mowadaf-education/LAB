import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isDirectPrintableImageUrl,
  isSafeEquipmentImageUrl,
  validateEquipmentImageFile,
} from './equipmentImageUtils';
import {
  buildEquipmentFormDraft,
  createEmptyEquipmentDraft,
  Equipment,
} from '../types/equipment';

test('isSafeEquipmentImageUrl permits valid raster/http/storage URLs and rejects unsafe schemes', () => {
  assert.equal(isSafeEquipmentImageUrl('https://firebasestorage.googleapis.com/v0/b/app/o/img.jpg'), true);
  assert.equal(isSafeEquipmentImageUrl('http://localhost:3000/img.png'), true);
  assert.equal(isSafeEquipmentImageUrl('data:image/jpeg;base64,/9j/4AAQ'), true);
  assert.equal(isSafeEquipmentImageUrl('data:image/png;base64,iVBORw0KGgo='), true);
  assert.equal(isSafeEquipmentImageUrl('fsblob:file_123'), true);
  assert.equal(isSafeEquipmentImageUrl('idb:file_123'), true);

  assert.equal(isSafeEquipmentImageUrl(''), false);
  assert.equal(isSafeEquipmentImageUrl(null), false);
  assert.equal(isSafeEquipmentImageUrl('javascript:alert(1)'), false);
  assert.equal(isSafeEquipmentImageUrl('data:image/svg+xml;base64,PHN2Zz4='), false);
  assert.equal(isSafeEquipmentImageUrl('data:text/html,<script>alert(1)</script>'), false);
});

test('isDirectPrintableImageUrl allows http(s) and raster data URLs only', () => {
  assert.equal(isDirectPrintableImageUrl('https://example.com/device.jpg'), true);
  assert.equal(isDirectPrintableImageUrl('data:image/webp;base64,UklGR'), true);
  assert.equal(isDirectPrintableImageUrl('fsblob:abc'), false);
  assert.equal(isDirectPrintableImageUrl('idb:abc'), false);
});

test('validateEquipmentImageFile rejects non-images, SVGs, and oversized files', () => {
  const validJpg = new File(['abc'], 'microscope.jpg', { type: 'image/jpeg' });
  assert.equal(validateEquipmentImageFile(validJpg), null);

  const svgFile = new File(['<svg></svg>'], 'icon.svg', { type: 'image/svg+xml' });
  assert.ok(validateEquipmentImageFile(svgFile));

  const pdfFile = new File(['%PDF'], 'doc.pdf', { type: 'application/pdf' });
  assert.ok(validateEquipmentImageFile(pdfFile));

  const oversized = new File([new Uint8Array(16 * 1024 * 1024)], 'huge.png', { type: 'image/png' });
  assert.ok(validateEquipmentImageFile(oversized));
});

test('buildEquipmentFormDraft preserves every editable Equipment field including imageUrl and calibration dates', () => {
  const fullItem: Equipment = {
    id: 'eq-1',
    name: 'مجهر ضوئي',
    smartNameAr: 'مجهر ضوئي ثنائي العينية',
    imageKeyword: 'MICROSCOPE BINOCULAIRE',
    type: 'optics',
    typeManuallySet: true,
    serialNumber: 'INV-42',
    status: 'reserved',
    totalQuantity: 10,
    availableQuantity: 7,
    brokenQuantity: 2,
    lastCalibration: '10/01/2026',
    nextCalibration: '10/01/2027',
    supplier: 'شركة التجهيز المخبري',
    source: 'وزارة التربية الوطنية',
    price: '45000 دج',
    location: 'مخبر العلوم - خزانة 2',
    registrationDate: '15/09/2024',
    foundationalInventory: '2024',
    decennialReview: '2026',
    exitDate: '',
    smartDescriptionAr: 'عدسات 4x إلى 100x مع إضاءة LED',
    notes: 'مجهز بغطاء واقٍ',
    imageUrl: 'https://example.com/microscope.jpg',
  };

  const draft = buildEquipmentFormDraft(fullItem);
  assert.equal(draft.name, fullItem.name);
  assert.equal(draft.smartNameAr, fullItem.smartNameAr);
  assert.equal(draft.imageKeyword, fullItem.imageKeyword);
  assert.equal(draft.type, 'optics');
  assert.equal(draft.typeManuallySet, true);
  assert.equal(draft.serialNumber, 'INV-42');
  assert.equal(draft.status, 'reserved');
  assert.equal(draft.totalQuantity, 10);
  assert.equal(draft.availableQuantity, 7);
  assert.equal(draft.brokenQuantity, 2);
  assert.equal(draft.lastCalibration, '10/01/2026');
  assert.equal(draft.nextCalibration, '10/01/2027');
  assert.equal(draft.supplier, 'شركة التجهيز المخبري');
  assert.equal(draft.source, 'وزارة التربية الوطنية');
  assert.equal(draft.price, '45000 دج');
  assert.equal(draft.location, 'مخبر العلوم - خزانة 2');
  assert.equal(draft.registrationDate, '15/09/2024');
  assert.equal(draft.foundationalInventory, '2024');
  assert.equal(draft.decennialReview, '2026');
  assert.equal(draft.smartDescriptionAr, fullItem.smartDescriptionAr);
  assert.equal(draft.notes, fullItem.notes);
  assert.equal(draft.imageUrl, fullItem.imageUrl);

  const empty = createEmptyEquipmentDraft();
  assert.equal(empty.imageUrl, '');
  assert.equal(empty.lastCalibration, '');
  assert.equal(empty.nextCalibration, '');
});
