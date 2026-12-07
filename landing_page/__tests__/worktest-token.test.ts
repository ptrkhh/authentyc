/** @jest-environment node */
// A test link is the developer's only key to their test, so a changed or made-up link must fail.
import { developerIdFromToken, testUrl } from '../lib/worktest/token';

const ID = '6f1c1d1e-0000-4000-8000-000000000001';
const tokenOf = (id: string) => testUrl(id).split('/test/')[1];

beforeEach(() => {
  process.env.WORKTEST_SECRET = 'test-secret';
});

it('round-trips a developer id', () => {
  expect(testUrl(ID)).toMatch(new RegExp(`^https://www\\.authentyc\\.ai/test/${ID}\\.[\\w-]{22}$`));
  expect(developerIdFromToken(tokenOf(ID))).toBe(ID);
});

it('rejects changed, borrowed and malformed tokens', () => {
  const token = tokenOf(ID);
  const [, signature] = token.split('.');
  const flipped = (signature[0] === 'A' ? 'B' : 'A') + signature.slice(1);
  expect(developerIdFromToken(`${ID}.${flipped}`)).toBeNull();
  expect(developerIdFromToken(`${ID.replace('1', '2')}.${signature}`)).toBeNull();
  for (const bad of ['', ID, `${ID}.`, `${token}.x`, `not-a-uuid.${signature}`, `${ID}.${signature.slice(1)}`]) {
    expect(developerIdFromToken(bad)).toBeNull();
  }
});

it('rejects tokens signed with another secret', () => {
  const token = tokenOf(ID);
  process.env.WORKTEST_SECRET = 'other-secret';
  expect(developerIdFromToken(token)).toBeNull();
});

it('refuses to sign without a secret', () => {
  delete process.env.WORKTEST_SECRET;
  expect(() => testUrl(ID)).toThrow('WORKTEST_SECRET');
});
