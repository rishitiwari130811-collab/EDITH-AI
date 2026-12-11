import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MILITARY_AFFIRMATIONS,
  AFFIRMATION_PILLARS,
  getAffirmationsByPillar,
  getRandomAffirmation,
  createRandomizedAffirmationDeck,
  resolveSwipeAction,
  computeCard3DTransform,
  RESTING_CARD_TILT,
  getAffirmationEnergyProfile,
  MIN_CARD_ROTATION_MS,
  MAX_CARD_ROTATION_MS,
  getCardRotationDurationMs,
  shouldRotateCardByDuration,
  shouldAutoShowCreedOverlay,
  toggleSavedAffirmationId,
  COCKPIT_TRANSITION_DURATION_MS,
  getCockpitTransitionProfile,
} from './affirmationEngine';

test('MILITARY_AFFIRMATIONS contains rich, valid military aspirant quotes across all pillars', () => {
  assert.ok(MILITARY_AFFIRMATIONS.length >= 12);
  for (const pillar of AFFIRMATION_PILLARS) {
    const matches = getAffirmationsByPillar(pillar);
    assert.ok(
      matches.length >= 2,
      `Expected at least 2 affirmations for pillar ${pillar}`
    );
    for (const item of matches) {
      assert.equal(item.pillar, pillar);
      assert.ok(item.quote.length > 20);
      assert.ok(item.attribution.length > 3);
      assert.ok(item.tacticalDirective.length > 10);
      assert.ok(item.serialCode.startsWith('NDA-CREED-'));
    }
  }
});

test('getRandomAffirmation never repeats excludeId when multiple candidates exist', () => {
  const first = MILITARY_AFFIRMATIONS[0];
  const next = getRandomAffirmation({
    excludeId: first.id,
    pillar: 'All',
    rng: () => 0,
  });
  assert.notEqual(next.id, first.id);
});

test('getRandomAffirmation respects pillar filter and excludeId together', () => {
  const consistencyPool = getAffirmationsByPillar('Daily Consistency');
  const firstConsistency = consistencyPool[0];
  const nextConsistency = getRandomAffirmation({
    excludeId: firstConsistency.id,
    pillar: 'Daily Consistency',
    rng: () => 0,
  });
  assert.equal(nextConsistency.pillar, 'Daily Consistency');
  assert.notEqual(nextConsistency.id, firstConsistency.id);
});

test('createRandomizedAffirmationDeck preserves all items without duplicates', () => {
  const deck = createRandomizedAffirmationDeck('All', () => 0.42);
  assert.equal(deck.length, MILITARY_AFFIRMATIONS.length);
  const uniqueIds = new Set(deck.map((d) => d.id));
  assert.equal(uniqueIds.size, MILITARY_AFFIRMATIONS.length);
});

test('resolveSwipeAction accurately detects left skip, right choose, and neutral drag', () => {
  assert.equal(resolveSwipeAction(0, 75), 'none');
  assert.equal(resolveSwipeAction(45, 75), 'none');
  assert.equal(resolveSwipeAction(-50, 75), 'none');
  assert.equal(resolveSwipeAction(80, 75), 'right');
  assert.equal(resolveSwipeAction(-85, 75), 'left');
});

test('computeCard3DTransform returns resting 3D tilt, drag rotation, and exit trajectories', () => {
  const neutral = computeCard3DTransform(0, 0, null);
  assert.equal(neutral.translateX, 0);
  assert.equal(neutral.rotateZ, RESTING_CARD_TILT.rotateZ);
  assert.equal(neutral.rotateY, RESTING_CARD_TILT.rotateY);
  assert.equal(neutral.rotateX, RESTING_CARD_TILT.rotateX);
  assert.equal(neutral.swipeProgress, 0);

  const draggingRight = computeCard3DTransform(100, -20, null);
  assert.ok(draggingRight.rotateY > RESTING_CARD_TILT.rotateY);
  assert.ok(draggingRight.rotateZ > RESTING_CARD_TILT.rotateZ);
  assert.ok(draggingRight.swipeProgress > 0.8);

  const exitLeft = computeCard3DTransform(0, 0, 'left');
  assert.ok(exitLeft.translateX < -400);
  assert.equal(exitLeft.swipeProgress, -1);

  const exitRight = computeCard3DTransform(0, 0, 'right');
  assert.ok(exitRight.translateX > 400);
  assert.equal(exitRight.swipeProgress, 1);
});

test('getAffirmationEnergyProfile maps quote energy lines into distinct color profiles', () => {
  const distinctTypes = new Set<string>();
  const distinctBackgrounds = new Set<string>();

  for (const item of MILITARY_AFFIRMATIONS) {
    const profile = getAffirmationEnergyProfile(item);
    assert.ok(profile.energyType.length > 0);
    assert.ok(profile.energyName.length > 0);
    assert.ok(profile.cardBackground.includes('linear-gradient'));
    assert.ok(profile.intensityScore >= 90 && profile.intensityScore <= 99);
    distinctTypes.add(profile.energyType);
    distinctBackgrounds.add(profile.cardBackground);
  }

  // Ensure all 5 energy types are represented across the affirmation deck
  assert.equal(distinctTypes.size, 5);
  assert.equal(distinctBackgrounds.size, 5);
});

test('getCardRotationDurationMs and shouldRotateCardByDuration enforce 20-30 minute rotation', () => {
  assert.equal(getCardRotationDurationMs(() => 0), MIN_CARD_ROTATION_MS);
  assert.equal(getCardRotationDurationMs(() => 1), MAX_CARD_ROTATION_MS);
  const mid = getCardRotationDurationMs(() => 0.5);
  assert.equal(mid, 25 * 60 * 1000);

  const start = 1_000_000;
  assert.equal(shouldRotateCardByDuration(start, start + 19 * 60 * 1000, mid), false);
  assert.equal(shouldRotateCardByDuration(start, start + 25 * 60 * 1000, mid), true);
  assert.equal(shouldRotateCardByDuration(start, start + 31 * 60 * 1000, mid), true);
});

test('toggleSavedAffirmationId adds and removes affirmation IDs deterministically', () => {
  const initial: string[] = [];
  const afterAdd = toggleSavedAffirmationId(initial, 'aff-manekshaw-01');
  assert.deepEqual(afterAdd, ['aff-manekshaw-01']);

  const afterSecondAdd = toggleSavedAffirmationId(afterAdd, 'aff-batra-03');
  assert.deepEqual(afterSecondAdd, ['aff-manekshaw-01', 'aff-batra-03']);

  const afterRemove = toggleSavedAffirmationId(afterSecondAdd, 'aff-manekshaw-01');
  assert.deepEqual(afterRemove, ['aff-batra-03']);
});

test('getCockpitTransitionProfile returns HUD glitch and radar-sweep descriptors for card updates', () => {
  const swipeProfile = getCockpitTransitionProfile('inferno-assault', 'swipe-next');
  assert.equal(swipeProfile.mode, 'glitch-sweep');
  assert.equal(swipeProfile.durationMs, COCKPIT_TRANSITION_DURATION_MS);
  assert.ok(swipeProfile.telemetryCode.includes('INFERNO-HUD'));
  assert.ok(swipeProfile.sweepBeamGradient.includes('linear-gradient'));
  assert.equal(swipeProfile.chromaticOffsetPx, 3);

  const rotateProfile = getCockpitTransitionProfile('glacier-endurance', 'auto-rotate');
  assert.equal(rotateProfile.mode, 'radar-sweep');
  assert.ok(rotateProfile.telemetryCode.includes('SIACHEN-HUD'));

  const lockProfile = getCockpitTransitionProfile('tactical-emerald', 'lock-in');
  assert.equal(lockProfile.mode, 'hud-lock');
  assert.ok(lockProfile.hudStatusLabel.includes('DIRECTIVE LOCKED'));
});

test('shouldAutoShowCreedOverlay shows card once per cycle until 20-30 minute refresh expires', () => {
  const start = 1_000_000;
  const duration = 25 * 60 * 1000;

  // 1. Fresh state or not yet shown in current cycle -> show once
  assert.equal(shouldAutoShowCreedOverlay(null, start), true);
  assert.equal(
    shouldAutoShowCreedOverlay(
      { rotatedAtMs: start, durationMs: duration, shownInCurrentCycle: false },
      start + 1000
    ),
    true
  );

  // 2. Already shown in current cycle and 20-30 min refresh not yet elapsed -> do NOT show again
  assert.equal(
    shouldAutoShowCreedOverlay(
      { rotatedAtMs: start, durationMs: duration, shownInCurrentCycle: true },
      start + 10 * 60 * 1000
    ),
    false
  );

  // 3. Once 20-30 min refresh duration expires -> show again for the refreshed card
  assert.equal(
    shouldAutoShowCreedOverlay(
      { rotatedAtMs: start, durationMs: duration, shownInCurrentCycle: true },
      start + 26 * 60 * 1000
    ),
    true
  );

  // 4. Velocity flick support in resolveSwipeAction
  assert.equal(resolveSwipeAction(28, 55, 0.52), 'right');
  assert.equal(resolveSwipeAction(-28, 55, -0.52), 'left');
});


