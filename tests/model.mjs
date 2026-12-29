import test from 'node:test';
import assert from 'node:assert/strict';
import { quote, money, share, samples, lastWeek } from '../src/model.ts';
test('fee is added separately from the conversion', () => {
  assert.deepEqual(quote('130'), { gbp: 13000, etb: 2681250, total: 13199 });
  assert.equal(money(quote('130').etb), '26,812.50');
  assert.equal(quote('1,02').etb, 21038);
  assert.deepEqual(quote('26812.50', true), quote('130.00'));
});
test('only valid in-range amounts are accepted', () => {
  for (const v of [
    '',
    'abc',
    '1e4',
    '0',
    '-10',
    '0.99',
    '1.234',
    '5000.01',
    '1,000.12',
  ])
    assert.equal(quote(v), null);
  assert.equal(quote('5000').total, 500199);
  assert.equal(quote('1031250', true).gbp, 500000);
});
test('sharing the same receipt twice keeps one copy', () => {
  const first = share([], samples[0], '12:05');
  assert.equal(share(first, samples[0], '12:06').length, 1);
  assert.equal(share(first, samples[1], '12:07').length, 2);
  assert.equal(first[0].receipt.person, 0);
});
test('the £150 preset matches the quote and fee on the review screen', () => {
  assert.deepEqual(quote('150'), { gbp: 15000, etb: 3093750, total: 15199 });
  assert.equal(money(quote('150').etb), '30,937.50');
});
test('the weekly chart groups sent amounts by local day, excluding pending and older transfers', () => {
  const now = new Date(2027, 0, 3, 12);
  const row = (day, gbp, status = 'Delivered') => ({
    ...samples[0],
    timestamp: new Date(2027, 0, day, 8).getTime(),
    gbp,
    status,
  });
  const days = lastWeek(
    [
      row(-4, 500),
      row(-3, 700),
      row(1, 300),
      row(1, 600),
      row(3, 800, 'Pending'),
      row(3, 150),
    ],
    now,
  );
  assert.deepEqual(
    days.map((d) => d.amount),
    [700, 0, 0, 0, 900, 0, 150],
  );
  assert.equal(days.at(-1).label, 'Sun');
});
