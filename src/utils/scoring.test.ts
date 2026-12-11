import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateNDAScore } from './scoring.ts';

test('calculateNDAScore correctly applies UPSC Maths pattern (+2.5 correct, -0.833 incorrect)', () => {
  const mockQuestions = [
    { id: '1', subject: 'Mathematics', correctIndex: 0 },
    { id: '2', subject: 'Mathematics', correctIndex: 1 },
    { id: '3', subject: 'Mathematics', correctIndex: 2 },
    { id: '4', subject: 'Mathematics', correctIndex: 3 },
  ];

  // 2 correct, 1 wrong, 1 unattempted
  const userAnswers: Record<number, number> = {
    0: 0, // correct (+2.5)
    1: 1, // correct (+2.5)
    2: 0, // wrong (-0.833)
    // 3 unattempted (0)
  };

  const res = calculateNDAScore(userAnswers, mockQuestions);
  assert.equal(res.correct, 2);
  assert.equal(res.incorrect, 1);
  assert.equal(res.unattempted, 1);
  assert.equal(res.mathsMarks, 4.17); // 5.0 - 0.833 = 4.167 -> 4.17
  assert.equal(res.netScore, 4.17);
  assert.equal(res.accuracy, 67); // 2 out of 3 attempted
});

test('calculateNDAScore correctly applies UPSC GAT pattern (+4.0 correct, -1.333 incorrect)', () => {
  const mockQuestions = [
    { id: 'g1', subject: 'English', correctIndex: 2 },
    { id: 'g2', subject: 'General Science', correctIndex: 3 },
  ];

  // 1 correct, 1 wrong
  const userAnswers: Record<number, number> = {
    0: 2, // correct (+4.0)
    1: 1, // wrong (-1.333)
  };

  const res = calculateNDAScore(userAnswers, mockQuestions);
  assert.equal(res.correct, 1);
  assert.equal(res.incorrect, 1);
  assert.equal(res.gatMarks, 2.67); // 4.0 - 1.333 = 2.667 -> 2.67
  assert.equal(res.netScore, 2.67);
  assert.equal(res.accuracy, 50);
});

test('calculateNDAScore handles zero attempts cleanly', () => {
  const mockQuestions = [
    { id: 'm1', subject: 'Mathematics', correctIndex: 0 },
  ];
  const res = calculateNDAScore({}, mockQuestions);
  assert.equal(res.correct, 0);
  assert.equal(res.incorrect, 0);
  assert.equal(res.unattempted, 1);
  assert.equal(res.netScore, 0);
  assert.equal(res.accuracy, 0);
});
