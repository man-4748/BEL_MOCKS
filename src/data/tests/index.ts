import { MockTest } from '../../types';
import { bel2023OfficialTest } from './bel2023Official';
import { bel2023OfficialSetBTest } from './bel2023OfficialSetB';
import { internetMarathon01Test } from './internetMarathon01';
import { practiceSet01Test } from './practiceSet01';
import { practiceSet03Test } from './practiceSet03';
import { pyq2014_2016Test } from './pyq2014_2016';
import { pyq2017_2019Test } from './pyq2017_2019';
import { pyq2020_2022Test } from './pyq2020_2022';
import { pyq2024Test } from './pyq2024';
import { pyq2025Test } from './pyq2025';

export const BUILTIN_TESTS: MockTest[] = [
  pyq2025Test,
  pyq2024Test,
  bel2023OfficialTest,
  bel2023OfficialSetBTest,
  pyq2020_2022Test,
  pyq2017_2019Test,
  pyq2014_2016Test,
  practiceSet01Test,
  practiceSet03Test,
  internetMarathon01Test,
];
