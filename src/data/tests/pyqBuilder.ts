import { Difficulty, MockTest, Question, SectionId, TopicId, YearGroup } from '../../types';

export type QTuple = [
  text: string,
  options: [string, string, string, string],
  correctIndex: 0 | 1 | 2 | 3,
  topic: TopicId,
  subtopic: string,
  difficulty: Difficulty,
  explanation: string,
];

function mapTuples(
  prefix: string,
  section: SectionId,
  sourceTag: string,
  items: QTuple[]
): Question[] {
  return items.map(([text, options, correctIndex, topic, subtopic, difficulty, explanation], idx) => ({
    id: `${prefix}-${section}-${idx + 1}`,
    section,
    questionNumber: idx + 1,
    text,
    options,
    correctIndex,
    topic,
    subtopic,
    difficulty,
    explanation,
    sourceTag,
  }));
}

export function buildYearWiseBelTest(config: {
  id: string;
  title: string;
  subtitle: string;
  examYear: string;
  yearGroup: YearGroup;
  examDate?: string;
  difficultyScore10: number;
  difficultyLabel: string;
  sourceInfo: string;
  sourceTag: string;
  aptitude: QTuple[];
  reasoning: QTuple[];
  mechanical: QTuple[];
}): MockTest {
  const aptQs = mapTuples(config.id, 'aptitude', config.sourceTag, config.aptitude);
  const rsnQs = mapTuples(config.id, 'reasoning', config.sourceTag, config.reasoning);
  const mechQs = mapTuples(config.id, 'mechanical', config.sourceTag, config.mechanical);

  return {
    id: config.id,
    title: config.title,
    subtitle: config.subtitle,
    category: 'Year-Wise PYQ Archive',
    examYear: config.examYear,
    yearGroup: config.yearGroup,
    examDate: config.examDate,
    durationMinutes: 120,
    positiveMarks: 1,
    negativeMarks: 0.25,
    difficultyScore10: config.difficultyScore10,
    difficultyLabel: config.difficultyLabel,
    sourceInfo: config.sourceInfo,
    sections: [
      { id: 'aptitude', name: 'General Aptitude', shortName: 'Gen. Aptitude', questionCount: aptQs.length },
      { id: 'reasoning', name: 'Reasoning', shortName: 'Reasoning', questionCount: rsnQs.length },
      { id: 'mechanical', name: 'Mechanical Engineering', shortName: 'Mechanical Engg', questionCount: mechQs.length },
    ],
    questions: [...aptQs, ...rsnQs, ...mechQs],
  };
}
