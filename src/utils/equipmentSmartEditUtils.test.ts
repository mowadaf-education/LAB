import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applySmartEditSuggestions,
  buildLocalEquipmentFormSuggestion,
  buildSmartEditSuggestionBundle,
} from './equipmentSmartEditUtils';
import { Equipment } from '../types/equipment';

test('buildSmartEditSuggestionBundle computes only changed fields and differentiates add vs improve', () => {
  const draft: Partial<Equipment> = {
    name: 'مجهر',
    type: 'other',
    location: 'المخبر',
    smartNameAr: '',
    imageKeyword: '',
    smartDescriptionAr: 'عدسات 40x',
    notes: '',
    serialNumber: 'INV-99',
    price: '32000 دج',
  };

  const bundle = buildSmartEditSuggestionBundle(
    draft,
    {
      name: 'مجهر ضوئي',
      smartNameAr: 'مجهر ضوئي ثنائي العينية',
      imageKeyword: 'MICROSCOPE OPTIQUE BINOCULAIRE',
      suggestedType: 'optics',
      suggestedLocation: 'خزانة الأجهزة البصرية',
      smartDescriptionAr: 'مجهر ضوئي بعدسات شيئية متدرجة مع إضاءة سفلية قابلة للضبط.',
      notes: 'تنظيف العدسات بورق بصري خاص بعد كل حصة.',
      summaryAr: 'تم تصنيف المجهر واقتراح المواصفات البصرية ومكان الحفظ المناسب.',
    },
    { source: 'ai', usedPhotoAnalysis: true }
  );

  assert.equal(bundle.source, 'ai');
  assert.equal(bundle.usedPhotoAnalysis, true);
  assert.equal(bundle.fields.length, 7);

  const nameField = bundle.fields.find((f) => f.key === 'name');
  assert.equal(nameField?.changeType, 'improve');
  assert.equal(nameField?.suggestedValue, 'مجهر ضوئي');

  const typeField = bundle.fields.find((f) => f.key === 'type');
  assert.equal(typeField?.changeType, 'add');
  assert.equal(typeField?.suggestedValue, 'optics');

  const locField = bundle.fields.find((f) => f.key === 'location');
  assert.equal(locField?.changeType, 'add'); // placeholder 'المخبر' treated as add
});

test('applySmartEditSuggestions merges only selected fields and preserves untouched record data', () => {
  const draft: Partial<Equipment> = {
    name: 'بيشر 250 مل',
    type: 'other',
    typeManuallySet: true,
    location: '',
    serialNumber: 'INV-12',
    imageUrl: 'https://example.com/beaker.jpg',
    totalQuantity: 15,
  };

  const bundle = buildSmartEditSuggestionBundle(
    draft,
    buildLocalEquipmentFormSuggestion(draft),
    { source: 'catalog' }
  );

  // Deselect 'notes' to verify selective apply
  const toggledFields = bundle.fields.map((f) =>
    f.key === 'notes' ? { ...f, selected: false } : f
  );

  const updated = applySmartEditSuggestions(draft, toggledFields);
  assert.equal(updated.type, 'glassware');
  assert.equal(updated.typeManuallySet, false);
  assert.ok(updated.location && updated.location.includes('الزجاجيات'));
  assert.equal(updated.notes, undefined);
  assert.equal(updated.serialNumber, 'INV-12');
  assert.equal(updated.imageUrl, 'https://example.com/beaker.jpg');
  assert.equal(updated.totalQuantity, 15);
});

test('buildSmartEditSuggestionBundle proposes imageUrl when draft photo is missing and applies selected photo', () => {
  const draft: Partial<Equipment> = {
    name: 'مجهر ضوئي',
    type: 'optics',
    imageUrl: '',
  };

  const bundle = buildSmartEditSuggestionBundle(
    draft,
    {
      name: 'مجهر ضوئي',
      smartNameAr: 'مجهر ضوئي ثنائي العينية',
      imageKeyword: 'MICROSCOPE OPTIQUE BINOCULAIRE',
      suggestedType: 'optics',
      suggestedLocation: 'خزانة الأجهزة البصرية',
      smartDescriptionAr: 'مجهر ضوئي مخبري',
      notes: 'يحفظ بعيداً عن الغبار',
      imageCandidates: [
        {
          id: 'wp_microscope',
          title: 'Binocular Microscope',
          thumbUrl: 'https://upload.wikimedia.org/microscope_thumb.jpg',
          fullUrl: 'https://upload.wikimedia.org/microscope.jpg',
          sourceName: 'Wikipedia',
        },
      ],
    },
    { source: 'ai' }
  );

  const imageField = bundle.fields.find((f) => f.key === 'imageUrl');
  assert.ok(imageField);
  assert.equal(imageField.changeType, 'add');
  assert.equal(imageField.suggestedValue, 'https://upload.wikimedia.org/microscope.jpg');

  const applied = applySmartEditSuggestions(draft, bundle.fields);
  assert.equal(applied.imageUrl, 'https://upload.wikimedia.org/microscope.jpg');
});
