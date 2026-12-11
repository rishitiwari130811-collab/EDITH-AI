export interface ScoringQuestion {
  id: string;
  subject: string;
  correctIndex: number;
}

export interface ScoringResult {
  correct: number;
  incorrect: number;
  unattempted: number;
  mathsMarks: number;
  gatMarks: number;
  netScore: number;
  maxPossibleScore: number;
  accuracy: number;
  negativeDeduction: number;
}

/**
 * Calculates official UPSC NDA examination scores with accurate negative marking:
 * Mathematics: +2.5 for correct, -0.833 for incorrect
 * GAT: +4.0 for correct, -1.333 for incorrect
 */
export function calculateNDAScore(
  answers: Record<number, number>,
  questions: ScoringQuestion[]
): ScoringResult {
  let correct = 0;
  let incorrect = 0;
  let unattempted = 0;
  let mathsMarks = 0;
  let gatMarks = 0;
  let negativeDeduction = 0;
  let maxPossibleScore = 0;

  questions.forEach((q, idx) => {
    const isMath = q.subject === 'Mathematics';
    const pos = isMath ? 2.5 : 4.0;
    const neg = isMath ? 2.5 / 3 : 4.0 / 3; // Official 1/3 penalty (0.8333... and 1.3333...)
    maxPossibleScore += pos;

    const userAns = answers[idx];
    if (userAns === undefined || userAns === -1) {
      unattempted++;
    } else if (userAns === q.correctIndex) {
      correct++;
      if (isMath) {
        mathsMarks += pos;
      } else {
        gatMarks += pos;
      }
    } else {
      incorrect++;
      negativeDeduction += neg;
      if (isMath) {
        mathsMarks -= neg;
      } else {
        gatMarks -= neg;
      }
    }
  });

  const totalAttempted = correct + incorrect;
  const accuracy = totalAttempted > 0 ? Math.round((correct / totalAttempted) * 100) : 0;
  const rawNet = mathsMarks + gatMarks;

  return {
    correct,
    incorrect,
    unattempted,
    mathsMarks: Math.round(mathsMarks * 100) / 100,
    gatMarks: Math.round(gatMarks * 100) / 100,
    netScore: Math.round(rawNet * 100) / 100,
    maxPossibleScore: Math.round(maxPossibleScore * 100) / 100,
    accuracy,
    negativeDeduction: Math.round(negativeDeduction * 100) / 100,
  };
}
