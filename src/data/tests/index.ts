import { MockTest } from '../../types';
import { bel2023OfficialTest } from './bel2023Official';
import { practiceSet01Test } from './practiceSet01';
import { practiceSet03Test } from './practiceSet03';
import { internetMarathon01Test } from './internetMarathon01';

export const BUILTIN_TESTS: MockTest[] = [
  bel2023OfficialTest,
  practiceSet01Test,
  practiceSet03Test,
  internetMarathon01Test,
];
