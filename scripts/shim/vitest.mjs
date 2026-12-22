// Bản thay thế tối giản của Vitest (chạy trên node:test) để test được khi chưa cài gói.
import assert from 'node:assert/strict';
export { describe, it } from 'node:test';
export function expect(actual) {
  return {
    toBe: (e) => assert.ok(Object.is(actual, e), `mong ${String(e)}, nhận ${String(actual)}`),
    toEqual: (e) => assert.deepStrictEqual(actual, e),
    toContain: (e) => assert.ok(actual.includes(e), `"${actual}" không chứa "${e}"`),
  };
}
