export type Difficulty = 'Easy' | 'Medium' | 'Hard';
export type Language = 'python' | 'javascript' | 'typescript' | 'java' | 'cpp' | 'c' | 'go' | 'rust';
export type ProblemStatus = 'solved' | 'attempted' | 'unsolved';

export interface Problem {
  id: number;
  title: string;
  slug: string;
  difficulty: Difficulty;
  topics: string[];
  companies: string[];
  acceptance: number;
  frequency: number;
  description: string;
  examples: Example[];
  constraints: string[];
  hints: string[];
  starterCode: Record<Language, string>;
  solution: string;
  timeComplexity: string;
  spaceComplexity: string;
  status?: ProblemStatus;
  isPremium?: boolean;
  isBookmarked?: boolean;
  tags?: string[];
}

export interface Example {
  input: string;
  output: string;
  explanation?: string;
}

export interface User {
  id: string;
  username: string;
  email: string;
  avatar?: string;
  level: number;
  xp: number;
  streak: number;
  joinedAt: string;
  solved: number;
  attempted: number;
  rank: number;
  badges: Badge[];
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  earnedAt?: string;
}

export interface Submission {
  id: string;
  problemId: number;
  language: Language;
  code: string;
  status: 'accepted' | 'wrong_answer' | 'time_limit' | 'runtime_error' | 'compile_error';
  runtime: string;
  memory: string;
  timestamp: string;
}

export interface Contest {
  id: string;
  title: string;
  description: string;
  startTime: string;
  endTime: string;
  duration: number;
  problems: number[];
  participants: number;
  status: 'upcoming' | 'live' | 'ended';
  type: 'weekly' | 'biweekly' | 'special';
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface RoadmapNode {
  id: string;
  title: string;
  description: string;
  problems: number[];
  completed: boolean;
  locked: boolean;
  position: { x: number; y: number };
  connections: string[];
}

export interface ProgressData {
  date: string;
  solved: number;
  score: number;
}
