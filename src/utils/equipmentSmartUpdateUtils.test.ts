import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildEquipmentLocalFallbackSuggestion,
  buildEquipmentSmartUpdatePatch,
  computeEquipmentFieldDiffs,
  createEquipmentDiffPreviewItem,
  hasEquipmentPatchChanges,
  isEquipmentMissingInfo,
  normalizeEquipmentSuggestion,
  selectEquipmentSmartUpdateTargets,
  summarizeEquipmentDiffItems,
} from './equipmentSmartUpdateUtils';
import type { Equipment } from '../types/equipment';

function makeEquipment(overrides: Partial<Equipment> = {}): Equipment {
  return {
    id: overrides.id || 'eq-1',
    name: overrides.name ?? 'مجهر ضوئي',
    type: overrides.type ?? 'optics',
    typeManuallySet: overrides.typeManuallySet ?? false,
    serialNumber: overrides.serialNumber ?? '101',
    status: overrides.status ?? 'functional',
    totalQuantity: overrides.totalQuantity ?? 4,
    availableQuantity: overrides.availableQuantity ?? 4,
    brokenQuantity: overrides.brokenQuantity ?? 0,
    location: overrides.location ?? 'خزانة الأجهزة البصرية',
    notes: overrides.notes ?? 'يُحفظ بعيداً عن الغبار',
    smartNameAr: overrides.smartNameAr ?? 'مجهر ضوئي مخبري',
    smartDescriptionAr: overrides.smartDescriptionAr ?? 'يُحفظ بعيداً عن الغبار',
    imageKeyword: overrides.imageKeyword ?? 'optical microscope',
    ...overrides,
  };
}

test('isEquipmentMissingInfo detects blank/placeholder fields and unclassified other type', () => {
  const complete = makeEquipment();
  assert.equal(isEquipmentMissingInfo(complete), false);

  const missingNotes = makeEquipment({ notes: '---', smartDescriptionAr: '' });
  assert.equal(isEquipmentMissingInfo(missingNotes), true);

  const genericLocation = makeEquipment({ location: 'مخبر العلوم' });
  assert.equal(isEquipmentMissingInfo(genericLocation), true);

  const unclassified = makeEquipment({
    name: 'أداة غير معروفة',
    smartNameAr: 'أداة غير معروفة',
    imageKeyword: '',
    type: 'other',
  });
  assert.equal(isEquipmentMissingInfo(unclassified), true);
});

test('selectEquipmentSmartUpdateTargets filters by selected, missing, and all scopes', () => {
  const items = [
    makeEquipment({ id: '1' }),
    makeEquipment({ id: '2', notes: '' }),
    makeEquipment({ id: '3', location: '' }),
  ];

  assert.deepEqual(
    selectEquipmentSmartUpdateTargets(items, ['1', '3'], 'selected').map((i) => i.id),
    ['1', '3']
  );
  assert.deepEqual(
    selectEquipmentSmartUpdateTargets(items, [], 'missing').map((i) => i.id),
    ['2', '3']
  );
  assert.deepEqual(
    selectEquipmentSmartUpdateTargets(items, [], 'all').map((i) => i.id),
    ['1', '2', '3']
  );
});

test('buildEquipmentSmartUpdatePatch preserves pre-filled fields when overwriteExisting is false', () => {
  const existing = makeEquipment({
    name: 'بيشر زجاجي قديم',
    type: 'glassware',
    location: 'الرف B2 — مخصص',
    notes: 'ملاحظة المخبر اليدوية',
    smartNameAr: '',
  });

  const suggestion = normalizeEquipmentSuggestion(existing, {
    id: existing.id,
    smartNameAr: 'بيشر مدرج 250 ml',
    suggestedType: 'glassware',
    suggestedLocation: 'خزانة الزجاجيات — الرف A1',
    smartDescriptionAr: 'زجاج البوروسيليكات المقاوم للحرارة',
    imageKeyword: 'graduated beaker',
  });

  const safePatch = buildEquipmentSmartUpdatePatch(existing, suggestion, false);
  assert.equal(safePatch.name, 'بيشر زجاجي قديم');
  assert.equal(safePatch.location, 'الرف B2 — مخصص');
  assert.equal(safePatch.notes, 'ملاحظة المخبر اليدوية');
  assert.equal(safePatch.smartNameAr, 'بيشر مدرج 250 ml');

  const diffs = computeEquipmentFieldDiffs(existing, safePatch);
  assert.equal(diffs.some((d) => d.status === 'replaced'), false);
  assert.equal(
    diffs.find((d) => d.field === 'smartNameAr')?.status,
    'added'
  );
});

test('buildEquipmentSmartUpdatePatch stages replacements with accurate diffs when overwriteExisting is true', () => {
  const existing = makeEquipment({
    name: 'مجهر قديم',
    type: 'other',
    location: 'المخزن القديم',
    notes: 'ملاحظة قديمة',
    smartNameAr: 'مجهر قديم',
    smartDescriptionAr: 'ملاحظة قديمة',
  });

  const suggestion = buildEquipmentLocalFallbackSuggestion({
    ...existing,
    name: 'مجهر ضوئي',
  });

  const patch = buildEquipmentSmartUpdatePatch(existing, {
    ...suggestion,
    smartNameAr: 'مجهر ضوئي ثنائي العينية',
    suggestedType: 'optics',
    suggestedLocation: 'خزانة الأجهزة البصرية — الرف الأول',
    smartDescriptionAr: 'أداة بصرية مخبرية دقيقة لفحص الشرائح المجهرية',
  }, true);

  assert.equal(hasEquipmentPatchChanges(existing, patch), true);
  assert.equal(patch.name, 'مجهر ضوئي ثنائي العينية');
  assert.equal(patch.type, 'optics');
  assert.equal(patch.location, 'خزانة الأجهزة البصرية — الرف الأول');

  const previewItem = createEquipmentDiffPreviewItem(existing, suggestion, true, patch);
  assert.equal(previewItem.hasAnyChange, true);
  assert.ok(previewItem.replacedCount >= 3);

  const nameDiff = previewItem.diffs.find((d) => d.field === 'name');
  assert.equal(nameDiff?.status, 'replaced');
  assert.equal(nameDiff?.beforeDisplay, 'مجهر قديم');
  assert.equal(nameDiff?.afterDisplay, 'مجهر ضوئي ثنائي العينية');

  const summary = summarizeEquipmentDiffItems([previewItem]);
  assert.equal(summary.totalAnalyzed, 1);
  assert.equal(summary.withChanges, 1);
  assert.equal(summary.approvedWithChanges, 1);
  assert.equal(summary.itemsWithReplacementsCount, 1);
});
