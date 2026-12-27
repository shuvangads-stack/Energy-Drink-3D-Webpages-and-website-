import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clamp,
  lerpHex,
  computeScrollState,
  computeCanChoreography,
  computePackTotals,
  validateReservationEmail,
} from './choreography';

test('clamp restricts numbers within bounds', () => {
  assert.equal(clamp(-2, 0, 1), 0);
  assert.equal(clamp(0.45, 0, 1), 0.45);
  assert.equal(clamp(4, 0, 1), 1);
});

test('lerpHex smoothly interpolates between hex colours', () => {
  assert.equal(lerpHex('#000000', '#ffffff', 0), '#000000');
  assert.equal(lerpHex('#000000', '#ffffff', 1), '#ffffff');
  assert.equal(lerpHex('#000000', '#ffffff', 0.5), '#808080');
});

test('computeScrollState maps chapter boundaries cleanly across 4 flavours', () => {
  const s0 = computeScrollState(0, 4);
  assert.equal(s0.activeIndex, 0);
  assert.equal(s0.fromIndex, 0);
  assert.equal(s0.toIndex, 1);
  assert.equal(s0.blend, 0);

  const sMid = computeScrollState(1 / 3, 4);
  assert.equal(sMid.activeIndex, 1);
  assert.ok(sMid.blend <= 0.01 || sMid.blend >= 0.99);

  const sEnd = computeScrollState(1, 4);
  assert.equal(sEnd.activeIndex, 3);
  assert.equal(sEnd.toIndex, 3);
  assert.equal(sEnd.blend, 1);
});

test('computeCanChoreography centers mobile cans, alternates desktop offsets, and completes full spins between stops', () => {
  const p0 = computeCanChoreography(0, 4, false, false);
  const p1 = computeCanChoreography(1 / 3, 4, false, false);
  const pMobile = computeCanChoreography(0.5, 4, true, false);
  const pReduced = computeCanChoreography(0.5, 4, false, true);

  assert.ok(p0.posX > 0.5, 'Chapter 0 can should rest on the right opposite left copy');
  assert.ok(p1.posX < -0.5, 'Chapter 1 can should rest on the left opposite right copy');
  assert.equal(pMobile.posX, 0, 'Mobile can should remain centered');
  assert.ok(Math.abs(p1.rotY - p0.rotY) > Math.PI * 1.5, 'Can completes a full choreographed turn between stops');
  assert.equal(pReduced.posZ, 0, 'Reduced motion suppresses dramatic zoom pulse');
});

test('computePackTotals applies 12% pack savings at 12 cans and tracks calories & caffeine', () => {
  const calories = { 'blood-orange': 15, yuzu: 10, berry: 15, mango: 15 };
  const full = computePackTotals(
    { 'blood-orange': 3, yuzu: 3, berry: 3, mango: 3 },
    120,
    calories,
    3.25,
    12
  );
  assert.equal(full.totalCans, 12);
  assert.equal(full.isFull, true);
  assert.equal(full.remaining, 0);
  assert.equal(full.savingsPercent, 12);
  assert.equal(full.subtotal, 34.32);
  assert.equal(full.totalCaffeineMg, 1440);
  assert.equal(full.avgCalories, 14);

  const partial = computePackTotals(
    { 'blood-orange': 4, yuzu: 0, berry: 0, mango: 0 },
    120,
    calories,
    3.25,
    12
  );
  assert.equal(partial.isFull, false);
  assert.equal(partial.remaining, 8);
  assert.equal(partial.savingsPercent, 0);
  assert.equal(partial.subtotal, 13);
});

test('validateReservationEmail catches empty and malformed emails', () => {
  assert.equal(validateReservationEmail('').valid, false);
  assert.equal(validateReservationEmail('not-an-email').valid, false);
  assert.equal(validateReservationEmail('hello@peppdrink.com').valid, true);
});
