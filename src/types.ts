export interface ClassroomProfile {
  id: string;
  name: string;
  location: string;
  yearLevel: string;
  subject: string;
  studentInterests: string[];
  learnerNeeds: string[]; // e.g., EAL/D, Extension, Support
  curriculum: string; // e.g., ACARA, IB, State Syllabus
}

export interface Resource {
  id: string;
  title: string;
  source: string;
  url: string;
  author?: string;
  date?: string;
  content: string;
  type: 'article' | 'video' | 'worksheet' | 'lesson-plan';
  ipStatus: string;
}

export interface EvaluationScorecard {
  accuracy: { score: number; explanation: string };
  bias: { score: number; explanation: string };
  safety: { score: number; explanation: string };
  ageAppropriateness: { score: number; explanation: string };
  culturalSensitivity: { score: number; explanation: string };
}

export interface AdaptedResource extends Resource {
  originalId: string;
  adaptationNotes: string;
}
