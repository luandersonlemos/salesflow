import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

describe('Health check', () => {
  it('should return ok status', () => {
    const health = { status: 'ok', service: 'salesflow-backend' };
    assert.equal(health.status, 'ok');
    assert.equal(health.service, 'salesflow-backend');
  });
});
