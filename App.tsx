import React, { useState, useEffect, useRef } from 'react';
import { CATEGORIES, Difficulty, GameState, StudyModule } from './types';
import { generateQuizQuestion } from './services/geminiService';
import { STUDY_MODULES } from './services/studyData';
import { TerminalContainer, TerminalHeader, TerminalButton, LoadingCursor } from './components/TerminalUI';
import { QuizView } from './components/QuizView';
import { FeedbackView } from './components/FeedbackView';
import { StudyMenuView, StudyContentView } from './components/StudyView';
import { ShieldAlert, Terminal, Activity, Cpu, BookOpen } from 'lucide-react';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>({
    status: 'intro',
    selectedDifficulty: null,
    currentQuestion: null,
    userAnswerIndex: null,
    streak: 0,
    history: { total: 0, correct: 0 }
  });

  // Sound effect ref (conceptual, not implemented with files to keep it simple/clean)
  const contentRef = useRef<HTMLDivElement>(null);

  // Scroll to top on new question or feedback or study content
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [gameState.status, gameState.currentQuestion, gameState.selectedStudyModule]);

  const startQuiz = async (difficulty: Difficulty) => {
    setGameState(prev => ({ 
      ...prev, 
      status: 'loading', 
      selectedDifficulty: difficulty,
      // Clear study selection when starting quiz
      selectedStudyModule: null 
    }));
    
    try {
      const question = await generateQuizQuestion(difficulty);
      setGameState(prev => ({
        ...prev,
        status: 'question',
        currentQuestion: question,
        userAnswerIndex: null,
        errorMessage: undefined
      }));
    } catch (e) {
      setGameState(prev => ({
        ...prev,
        status: 'error',
        errorMessage: '教官AIとの接続に失敗。ネットワークまたはAPIキーを確認せよ。'
      }));
    }
  };

  const openStudyMenu = () => {
    setGameState(prev => ({ ...prev, status: 'study_menu', selectedStudyModule: null }));
  };

  const openStudyChapter = (module: StudyModule) => {
    setGameState(prev => ({ ...prev, status: 'study_content', selectedStudyModule: module }));
  };

  const handleAnswer = (index: number) => {
    setGameState(prev => {
      const isCorrect = index === prev.currentQuestion?.correctIndex;
      return {
        ...prev,
        status: 'feedback',
        userAnswerIndex: index,
        streak: isCorrect ? prev.streak + 1 : 0,
        history: {
          total: prev.history.total + 1,
          correct: prev.history.correct + (isCorrect ? 1 : 0)
        }
      };
    });
  };

  const handleNext = () => {
    if (gameState.selectedDifficulty) {
      startQuiz(gameState.selectedDifficulty);
    }
  };

  const resetGame = () => {
    setGameState({
      status: 'intro',
      selectedDifficulty: null,
      currentQuestion: null,
      userAnswerIndex: null,
      streak: 0,
      history: { total: 0, correct: 0 }
    });
  };

  const goBackToStudyMenu = () => {
    setGameState(prev => ({ ...prev, status: 'study_menu', selectedStudyModule: null }));
  };

  // Common wrapper with safe scrolling layout
  const MainWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <main className="min-h-screen bg-[#050505] text-green-500 font-mono w-full flex flex-col items-center py-8 px-4 md:py-12">
      <div className="w-full max-w-4xl my-auto" ref={contentRef}>
        {children}
      </div>
    </main>
  );

  // Intro Screen
  if (gameState.status === 'intro') {
    return (
      <MainWrapper>
        <TerminalContainer>
          <div className="text-center space-y-6">
            <div className="flex justify-center mb-6">
              <ShieldAlert className="w-20 h-20 text-green-500 animate-pulse" />
            </div>
            
            <h1 className="text-4xl md:text-5xl font-bold tracking-tighter glitch-text mb-2">
              TCP/IP<br/>DRILL INSTRUCTOR
            </h1>
            
            <p className="text-green-400 text-lg md:text-xl border-y border-green-800 py-4">
              "スタックを極めろ。さもなくば回線から去れ。"
            </p>

            <div className="text-left text-sm md:text-base text-green-700 space-y-2 bg-black/50 p-4 rounded border border-green-900">
               <p> > システムチェック: 正常</p>
               <p> > モジュール読み込み中: ETHERNET, IP, TCP, UDP...</p>
               <p> > ターゲット: 新人エンジニア</p>
               <p> > 目標: RFC完全準拠 <LoadingCursor /></p>
            </div>

            <div className="pt-4 flex flex-col gap-6">
              <div>
                <h3 className="text-green-500 mb-4 font-bold uppercase tracking-widest text-sm">基礎学習 (PRE-TRAINING)</h3>
                <TerminalButton onClick={openStudyMenu} className="w-full border-dashed border-green-700 hover:border-green-500">
                  <BookOpen className="w-5 h-5" /> 基礎訓練マニュアルを読む
                </TerminalButton>
              </div>

              <div>
                <h3 className="text-green-500 mb-4 font-bold uppercase tracking-widest text-sm">実戦演習 (DRILL MODULES)</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {CATEGORIES.map(cat => (
                    <TerminalButton key={cat.id} onClick={() => startQuiz(cat.id)}>
                      <div className="flex flex-col items-start">
                          <span className="font-bold text-lg">{cat.label}</span>
                          <span className="text-xs text-green-700 normal-case">{cat.description}</span>
                      </div>
                    </TerminalButton>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </TerminalContainer>
      </MainWrapper>
    );
  }

  // Study Menu Screen
  if (gameState.status === 'study_menu') {
    return (
      <MainWrapper>
        <TerminalContainer>
          <StudyMenuView 
            modules={STUDY_MODULES} 
            onSelectModule={openStudyChapter} 
            onBack={resetGame}
          />
        </TerminalContainer>
      </MainWrapper>
    );
  }

  // Study Content Screen
  if (gameState.status === 'study_content' && gameState.selectedStudyModule) {
    return (
      <MainWrapper>
        <TerminalContainer>
          <StudyContentView 
            module={gameState.selectedStudyModule} 
            onBack={goBackToStudyMenu}
            onStartQuiz={startQuiz}
          />
        </TerminalContainer>
      </MainWrapper>
    );
  }

  // Loading Screen
  if (gameState.status === 'loading') {
    return (
      <MainWrapper>
        <TerminalContainer className="items-center justify-center min-h-[300px]">
          <Activity className="w-16 h-16 text-green-500 animate-spin mb-6" />
          <h2 className="text-2xl font-bold animate-pulse text-center">シナリオ生成中...</h2>
          <div className="w-full max-w-xs h-2 bg-green-900 rounded mt-4 overflow-hidden relative">
             <div className="absolute top-0 left-0 h-full bg-green-500 animate-[progress_2s_ease-in-out_infinite] w-full origin-left transform scale-x-0"></div>
          </div>
          <p className="mt-4 text-green-700 text-sm">RFC 791/793 照会中...</p>
        </TerminalContainer>
      </MainWrapper>
    );
  }

  // Error Screen
  if (gameState.status === 'error') {
    return (
      <MainWrapper>
        <TerminalContainer>
           <TerminalHeader title="システムエラー" />
           <p className="text-red-500">{gameState.errorMessage}</p>
           <TerminalButton variant="danger" onClick={resetGame}>システム再起動</TerminalButton>
        </TerminalContainer>
      </MainWrapper>
    );
  }

  // Quiz & Feedback Screens
  return (
    <MainWrapper>
        
        {/* Stats Bar */}
        <div className="flex justify-between items-center mb-4 px-2 font-bold text-xs md:text-sm uppercase tracking-wider text-green-700">
           <div className="flex items-center gap-2">
             <Terminal className="w-4 h-4" />
             <span>セッション: {gameState.selectedDifficulty}</span>
           </div>
           <div className="flex gap-6">
             <span className={gameState.streak > 2 ? 'text-green-400 animate-pulse' : ''}>
               連続正解: {gameState.streak}
             </span>
             <span>
               正答率: {gameState.history.total > 0 ? Math.round((gameState.history.correct / gameState.history.total) * 100) : 0}%
             </span>
           </div>
        </div>

        <TerminalContainer>
           <div className="absolute top-4 right-4 text-green-800 opacity-50 pointer-events-none">
             <Cpu className="w-24 h-24" />
           </div>

           <TerminalHeader 
             title={gameState.status === 'feedback' ? "デブリーフィング (結果)" : "訓練実施中"} 
             subtitle="パケットキャプチャ解析中..." 
           />

           {gameState.status === 'question' && gameState.currentQuestion && (
             <QuizView 
               question={gameState.currentQuestion} 
               onAnswer={handleAnswer} 
             />
           )}

           {gameState.status === 'feedback' && gameState.currentQuestion && gameState.userAnswerIndex !== null && (
             <FeedbackView 
               question={gameState.currentQuestion} 
               userAnswerIndex={gameState.userAnswerIndex}
               onNext={handleNext}
               onRetry={resetGame}
             />
           )}
           
           <div className="mt-8 border-t border-green-900/50 pt-4 flex justify-between items-center text-xs text-green-800">
             <span>稼働時間: {(performance.now() / 1000).toFixed(0)}s</span>
             <button onClick={resetGame} className="hover:text-green-500 transition-colors uppercase">[ セッション中止 ]</button>
           </div>
        </TerminalContainer>
    </MainWrapper>
  );
};

export default App;