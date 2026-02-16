import React from 'react';
import { QuizQuestion } from '../types';
import { TerminalButton, AsciiDisplay } from './TerminalUI';
import { CheckCircle, XCircle, ArrowRight } from 'lucide-react';

interface FeedbackViewProps {
  question: QuizQuestion;
  userAnswerIndex: number;
  onNext: () => void;
  onRetry: () => void;
}

export const FeedbackView: React.FC<FeedbackViewProps> = ({ question, userAnswerIndex, onNext }) => {
  const isCorrect = userAnswerIndex === question.correctIndex;

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className={`p-4 border-2 ${isCorrect ? 'border-green-500 bg-green-900/20' : 'border-red-500 bg-red-900/20'} rounded`}>
        <div className="flex items-center gap-4 mb-2">
          {isCorrect ? (
            <CheckCircle className="w-8 h-8 text-green-500" />
          ) : (
            <XCircle className="w-8 h-8 text-red-500" />
          )}
          <h2 className={`text-2xl font-bold uppercase ${isCorrect ? 'text-green-500' : 'text-red-500'}`}>
            {isCorrect ? '正解 (EXCELLENT)' : '不合格 (INCORRECT)'}
          </h2>
        </div>
        <p className="text-lg">
          {isCorrect 
            ? 'RFC通りの完璧な判断だ。' 
            : `甘い。正解は [${question.correctIndex + 1}] だ。基礎がなっていない。`}
        </p>
      </div>

      <div className="space-y-4">
        <h3 className="text-green-400 font-bold border-b border-green-800 pb-1 w-max">教官の解説 (DEBRIEFING)</h3>
        {/* whitespace-pre-wrap ensures that if ASCII art is included in the text, it preserves line breaks */}
        <div className="text-green-100 leading-relaxed whitespace-pre-wrap font-mono bg-black/30 p-4 rounded border border-green-900/30">
          {question.explanation}
        </div>
        
        <div className="mt-4 opacity-75">
          <p className="text-xs text-green-700 mb-1">証拠ログ (EVIDENCE LOG):</p>
          <AsciiDisplay content={question.asciiArt} />
        </div>
      </div>

      <div className="flex justify-end pt-4">
        <TerminalButton onClick={onNext}>
          次の訓練へ <ArrowRight className="w-4 h-4" />
        </TerminalButton>
      </div>
    </div>
  );
};