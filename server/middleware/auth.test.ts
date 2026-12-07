import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { resolveVerifiedSchoolId } from './auth.ts';

describe('resolveVerifiedSchoolId security guarantees', () => {
  it('allows verified admin users to scope to requested header schoolId', async () => {
    const result = await resolveVerifiedSchoolId('admin-1', 'school-999', true);
    assert.equal(result, 'school-999');
  });

  it('fails closed to uid when lookup throws instead of trusting client headerSchoolId', async () => {
    const result = await resolveVerifiedSchoolId(
      'user-123',
      'spoofed-school-456',
      false,
      async () => {
        throw new Error('Simulated Firestore outage');
      }
    );
    assert.equal(result, 'user-123');
  });

  it('throws mismatch error when non-admin requests a different school than membership', async () => {
    await assert.rejects(
      () =>
        resolveVerifiedSchoolId(
          'user-123',
          'other-school',
          false,
          async () => 'school-abc'
        ),
      /School membership mismatch/
    );
  });

  it('returns matching schoolId when header matches user membership', async () => {
    const result = await resolveVerifiedSchoolId(
      'user-123',
      'school-abc',
      false,
      async () => 'school-abc'
    );
    assert.equal(result, 'school-abc');
  });
});
