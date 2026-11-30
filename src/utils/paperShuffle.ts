import { MockTest, Question } from '../types';

function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Shuffles option order for each question so Practice Sets do not leak answers
 * at option (a) during live mock simulation. Preserves correctIndex accurately.
 */
export function prepareTestForExam(test: MockTest, shuffleOptions: boolean): MockTest {
  if (!shuffleOptions) return test;

  const shuffledQuestions: Question[] = test.questions.map((q, idx) => {
    // Keep "True/False" style option pairs in natural order if desired, or shuffle all 4
    const rng = seededRandom(idx * 97 + q.id.length * 31 + 17);
    const tagged = q.options.map((text, origIdx) => ({
      text,
      isCorrect: origIdx === q.correctIndex,
      sortKey: rng(),
    }));
    tagged.sort((a, b) => a.sortKey - b.sortKey);

    const newOptions = tagged.map((t) => t.text) as [string, string, string, string];
    const newCorrectIndex = tagged.findIndex((t) => t.isCorrect) as 0 | 1 | 2 | 3;

    return {
      ...q,
      options: newOptions,
      correctIndex: newCorrectIndex,
    };
  });

  return {
    ...test,
    questions: shuffledQuestions,
  };
}
