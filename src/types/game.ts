export enum StageId {
  Stage1Hub = 1,
  Stage2Library = 2,
  Stage3VerbHunter = 3,
  Stage4TimePuzzle = 4,
  Stage5FinalMission = 5,
}

export interface StageMeta {
  id: StageId;
  shortName: string;
  title: string;
  subtitle: string;
  eraLabel: string;
  description: string;
}

export interface TopicExample {
  en: string;
  id: string;
  highlight?: string;
}

export interface LibraryTopic {
  id: string;
  index: number;
  artifactName: string;
  title: string;
  subtitle: string;
  accentColor: string;
  explanationId: string;
  formulas: { label: string; pattern: string }[];
  examples: TopicExample[];
  realLifeTitle: string;
  realLifeDesc: string;
  realLifeSentence: TopicExample;
  miniCheck: {
    question: string;
    options: string[];
    correctIndex: number;
    feedback: string;
  };
}

export type DifficultyLevel = 'easy' | 'medium' | 'hard';
export type VerbType = 'regular' | 'irregular';

export interface VerbChallenge {
  id: string;
  difficulty: DifficultyLevel;
  verbType: VerbType;
  baseVerb: string;
  meaningId: string;
  sentenceBefore: string;
  sentenceAfter: string;
  translationId: string;
  correctV2: string;
  options: string[];
  explanationId: string;
}

export type PuzzleKind = 'word-order' | 'fill-blank' | 'fix-error';

export interface TimePuzzleItem {
  id: string;
  kind: PuzzleKind;
  difficulty: DifficultyLevel;
  promptId: string;
  hintId: string;
  // For 'word-order'
  tokens?: string[];
  correctSentence?: string;
  // For 'fill-blank'
  sentenceBefore?: string;
  sentenceAfter?: string;
  options?: string[];
  correctAnswer?: string;
  // For 'fix-error'
  faultySentenceWords?: string[];
  faultyIndex?: number;
  replacementOptions?: string[];
  correctReplacement?: string;
  fixedSentence?: string;
  translationId: string;
  explanationId: string;
}

export interface FinalQuizQuestion {
  id: string;
  difficulty: DifficultyLevel;
  category: string;
  contextPassage?: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanationId: string;
}

export interface PlayerProgress {
  studentName: string;
  currentStage: StageId;
  discoveredTopics: string[];
  verbHunterSolved: string[];
  verbHunterScore: number;
  timePuzzleSolved: string[];
  timePuzzleScore: number;
  finalBestScore: number | null;
  finalAttempts: number;
  earnedBadges: string[];
}
