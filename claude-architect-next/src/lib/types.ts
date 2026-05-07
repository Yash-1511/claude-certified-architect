export type OptionLetter = "A" | "B" | "C" | "D";

export interface Question {
  id: number;
  scenario: string;
  scenarioContext: string;
  domain: number;
  domainName: string;
  taskStatement: string;
  question: string;
  options: Record<OptionLetter, string>;
  correct: OptionLetter;
  explanation: string;
}

export interface ExamSet {
  id: string;
  title: string;
  timeLimit: number; // minutes
  questions: Question[];
}

export interface ExamSetIndexEntry {
  id: string;
  title: string;
  questions: number;
  timeLimit: number;
}

export interface ExamResult {
  setId: string;
  answers: Record<number, OptionLetter>;
  flagged: number[];
  startTime: number;
  endTime: number;
}

export const PASS_THRESHOLD = 720;
export const SCALE_MIN = 100;
export const SCALE_MAX = 1000;

export const DOMAINS: Record<number, string> = {
  1: "Agentic Architecture & Orchestration",
  2: "Tool Design & MCP Integration",
  3: "Claude Code Config & Workflows",
  4: "Prompt Engineering & Structured Output",
  5: "Context Management & Reliability",
};
