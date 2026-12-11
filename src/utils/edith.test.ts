import test from 'node:test';
import assert from 'node:assert/strict';
import { isHeyGreeting, isPortraitRequest, shouldDisplayPortrait, resolveEdithMode } from './edith.ts';

test('isHeyGreeting detects conversational openings accurately', () => {
  assert.equal(isHeyGreeting('Hey'), true);
  assert.equal(isHeyGreeting('hey'), true);
  assert.equal(isHeyGreeting('Hey!'), true);
  assert.equal(isHeyGreeting('Hey EDITH'), true);
  assert.equal(isHeyGreeting('Hello'), true);
  assert.equal(isHeyGreeting('Hi'), true);
  assert.equal(isHeyGreeting('Calculate sin 30 degrees'), false);
  assert.equal(isHeyGreeting(''), false);
});

test('isPortraitRequest detects requests to view designated portrait', () => {
  assert.equal(isPortraitRequest('Show me your portrait'), true);
  assert.equal(isPortraitRequest('show picture'), true);
  assert.equal(isPortraitRequest('who are you'), true);
  assert.equal(isPortraitRequest('What is the square root of 25'), false);
});

test('shouldDisplayPortrait follows display rules strictly', () => {
  // Shown on new conversation
  assert.equal(shouldDisplayPortrait('', true), true);
  // Shown on Hey
  assert.equal(shouldDisplayPortrait('Hey', false), true);
  // Shown on explicit portrait request
  assert.equal(shouldDisplayPortrait('Show portrait', false), true);
  // NOT shown during standard ongoing study explanation
  assert.equal(shouldDisplayPortrait('In step 2, we divided by cos A', false), false);
  assert.equal(shouldDisplayPortrait('Explain determinants', false), false);
});

test('resolveEdithMode correctly maps context to mode', () => {
  assert.equal(resolveEdithMode('Hey'), 'free_time');
  assert.equal(resolveEdithMode('Can we talk about movies and creative videos?'), 'free_time');
  assert.equal(resolveEdithMode('Teach me Trigonometry from fundamentals'), 'study_mode');
  assert.equal(resolveEdithMode('How do I calculate the determinant of a 2x2 matrix?'), 'study_mode');
  assert.equal(resolveEdithMode('This is urgent, need immediate decision on schedule panic'), 'urgent');
});
