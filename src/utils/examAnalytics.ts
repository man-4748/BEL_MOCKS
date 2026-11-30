import {
  Difficulty,
  ExamResult,
  MockTest,
  QuestionResponseState,
  SectionStat,
  TopicId,
  TopicStat,
} from '../types';

export function computePaperDifficulty10(test: MockTest): number {
  if (test.questions.length === 0) return test.difficultyScore10 || 5.0;
  const weights: Record<Difficulty, number> = {
    Easy: 4.0,
    Moderate: 6.5,
    Hard: 9.2,
  };
  const sum = test.questions.reduce((acc, q) => acc + weights[q.difficulty], 0);
  const raw = sum / test.questions.length;
  // Blend computed question distribution with curated benchmark
  const blended = test.difficultyScore10 ? 0.5 * raw + 0.5 * test.difficultyScore10 : raw;
  return Math.round(Math.min(10, Math.max(1, blended)) * 10) / 10;
}

export function evaluateExam(
  test: MockTest,
  responses: Record<string, QuestionResponseState>,
  timeUsedSeconds: number
): ExamResult {
  let correct = 0;
  let wrong = 0;
  let skipped = 0;

  const diffBreakdown: ExamResult['paperDifficultyBreakdown'] = {
    Easy: { total: 0, correct: 0, wrong: 0 },
    Moderate: { total: 0, correct: 0, wrong: 0 },
    Hard: { total: 0, correct: 0, wrong: 0 },
  };

  const sectionMap = new Map<string, SectionStat>();
  for (const sec of test.sections) {
    sectionMap.set(sec.id, {
      id: sec.id,
      name: sec.name,
      total: 0,
      attempted: 0,
      correct: 0,
      wrong: 0,
      skipped: 0,
      score: 0,
      maxScore: 0,
      accuracyPct: 0,
      timeSpentSeconds: 0,
    });
  }

  const topicMap = new Map<
    TopicId,
    {
      total: number;
      attempted: number;
      correct: number;
      wrong: number;
      skipped: number;
      score: number;
      maxScore: number;
      missedSubtopics: Set<string>;
    }
  >();

  for (const q of test.questions) {
    const resp = responses[q.id];
    const selected = resp?.selectedOption ?? null;
    const tSpent = resp?.timeSpentSeconds ?? 0;

    diffBreakdown[q.difficulty].total += 1;

    const sec = sectionMap.get(q.section);
    if (sec) {
      sec.total += 1;
      sec.maxScore += test.positiveMarks;
      sec.timeSpentSeconds += tSpent;
    }

    if (!topicMap.has(q.topic)) {
      topicMap.set(q.topic, {
        total: 0,
        attempted: 0,
        correct: 0,
        wrong: 0,
        skipped: 0,
        score: 0,
        maxScore: 0,
        missedSubtopics: new Set(),
      });
    }
    const tEntry = topicMap.get(q.topic)!;
    tEntry.total += 1;
    tEntry.maxScore += test.positiveMarks;

    if (selected === null) {
      skipped += 1;
      if (sec) sec.skipped += 1;
      tEntry.skipped += 1;
      tEntry.missedSubtopics.add(q.subtopic);
    } else if (selected === q.correctIndex) {
      correct += 1;
      diffBreakdown[q.difficulty].correct += 1;
      if (sec) {
        sec.attempted += 1;
        sec.correct += 1;
        sec.score += test.positiveMarks;
      }
      tEntry.attempted += 1;
      tEntry.correct += 1;
      tEntry.score += test.positiveMarks;
    } else {
      wrong += 1;
      diffBreakdown[q.difficulty].wrong += 1;
      if (sec) {
        sec.attempted += 1;
        sec.wrong += 1;
        sec.score -= test.negativeMarks;
      }
      tEntry.attempted += 1;
      tEntry.wrong += 1;
      tEntry.score -= test.negativeMarks;
      tEntry.missedSubtopics.add(q.subtopic);
    }
  }

  const sectionStats: SectionStat[] = Array.from(sectionMap.values()).map((s) => ({
    ...s,
    score: Math.round(s.score * 100) / 100,
    accuracyPct: s.attempted > 0 ? Math.round((s.correct / s.attempted) * 1000) / 10 : 0,
  }));

  const topicStats: TopicStat[] = Array.from(topicMap.entries())
    .map(([topic, d]) => {
      const accuracyPct = d.attempted > 0 ? Math.round((d.correct / d.attempted) * 1000) / 10 : 0;
      const scorePct = d.maxScore > 0 ? Math.round((d.score / d.maxScore) * 1000) / 10 : 0;
      let priority: TopicStat['priority'] = 'Strong';
      let isWeak = false;

      if ((d.attempted === 0 && d.total > 0) || scorePct < 35 || (d.attempted > 0 && accuracyPct < 50)) {
        priority = 'Critical';
        isWeak = true;
      } else if (scorePct < 55 || accuracyPct < 65) {
        priority = 'High';
        isWeak = true;
      } else if (scorePct < 70 || accuracyPct < 75) {
        priority = 'Moderate';
        isWeak = d.wrong > 0;
      }

      return {
        topic,
        total: d.total,
        attempted: d.attempted,
        correct: d.correct,
        wrong: d.wrong,
        skipped: d.skipped,
        score: Math.round(d.score * 100) / 100,
        maxScore: d.maxScore,
        accuracyPct,
        scorePct,
        isWeak,
        priority,
        missedSubtopics: Array.from(d.missedSubtopics),
      };
    })
    .sort((a, b) => a.scorePct - b.scorePct);

  const weakTopics = topicStats.filter((t) => t.isWeak);
  // Guarantee at least top 2 lowest-scoring topics appear if user skipped or scored < 100%
  const studyPlanSource =
    weakTopics.length > 0
      ? weakTopics
      : topicStats.filter((t) => t.scorePct < 100).slice(0, 3);

  const studyPlanTopics = studyPlanSource.map((t) => ({
    topic: t.topic,
    subtopics: t.missedSubtopics.slice(0, 5),
    priority: t.priority,
    reason:
      t.attempted === 0
        ? `0 of ${t.total} attempted — unattempted topic gap`
        : `${t.accuracyPct}% accuracy (${t.correct}/${t.attempted} correct, ${t.wrong} negative marks)`,
  }));

  const attempted = correct + wrong;
  const rawPositive = correct * test.positiveMarks;
  const negativePenalty = wrong * test.negativeMarks;
  const netScore = Math.round((rawPositive - negativePenalty) * 100) / 100;
  const maxScore = test.questions.length * test.positiveMarks;
  const percentage = maxScore > 0 ? Math.round((netScore / maxScore) * 1000) / 10 : 0;
  const accuracyPct = attempted > 0 ? Math.round((correct / attempted) * 1000) / 10 : 0;

  return {
    testId: test.id,
    testTitle: test.title,
    submittedAt: new Date().toISOString(),
    totalQuestions: test.questions.length,
    attempted,
    correct,
    wrong,
    skipped,
    rawPositive,
    negativePenalty,
    netScore,
    maxScore,
    percentage,
    accuracyPct,
    timeUsedSeconds,
    paperDifficulty10: computePaperDifficulty10(test),
    paperDifficultyBreakdown: diffBreakdown,
    sectionStats,
    topicStats,
    weakTopics,
    studyPlanTopics,
    responses,
  };
}
