export type Difficulty = 'L2' | 'L3' | 'L4' | 'RANDOM';

export interface QuizQuestion {
  category: string;
  topic: string; // Specific subject (e.g., "IP Fragmentation", "TCP Handshake")
  scenario: string;
  asciiArt: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string; // The "Teacher's" detailed breakdown
}

export interface StudyChapter {
  title: string;
  content: string;
  asciiArt?: string;
}

export interface StudyModule {
  id: Difficulty;
  title: string;
  description: string;
  chapters: StudyChapter[];
}

export interface GameState {
  status: 'intro' | 'loading' | 'question' | 'feedback' | 'error' | 'study_menu' | 'study_content';
  selectedDifficulty: Difficulty | null;
  currentQuestion: QuizQuestion | null;
  userAnswerIndex: number | null;
  streak: number;
  history: {
    total: number;
    correct: number;
  };
  selectedStudyModule?: StudyModule | null;
  errorMessage?: string;
}

export const CATEGORIES: { id: Difficulty; label: string; description: string }[] = [
  { id: 'L2', label: 'L2: イーサネット/ARP', description: 'MACアドレス, ARP, ブロードキャストドメイン' },
  { id: 'L3', label: 'L3: IPルーティング', description: 'サブネット計算, IPヘッダ, ルーティングテーブル' },
  { id: 'L4', label: 'L4: TCP/UDP', description: '3ウェイハンドシェイク, フラグ制御, 再送, ポート' },
  { id: 'RANDOM', label: 'ランダム (実戦)', description: '全レイヤーからの無差別出題' },
];