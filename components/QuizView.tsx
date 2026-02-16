import React from 'react';
import { QuizQuestion } from '../types';
import { TerminalButton, AsciiDisplay } from './TerminalUI';

interface QuizViewProps {
  question: QuizQuestion;
  onAnswer: (index: number) => void;
}

export const QuizView: React.FC<QuizViewProps> = ({ question, onAnswer }) => {
  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex justify-between items-end border-b border-green-900 pb-2">
        <span className="text-green-600 font-bold uppercase text-sm">
          [{question.category}] <span className="text-green-400">{question.topic}</span>
        </span>
        <span className="text-green-800 text-xs">RFC_CHECK: STRICT</span>
      </div>

      <div className="text-green-100 text-lg leading-relaxed">
        {question.scenario}
      </div>

      <div className="my-4">
        <AsciiDisplay content={question.asciiArt} />
      </div>

      <div className="text-green-300 font-bold text-lg border-l-4 border-green-600 pl-4 py-2">
        問: {question.question}
      </div>

      <div className="grid grid-cols-1 gap-4 mt-6">
        {question.options.map((option, idx) => (
          <TerminalButton
            key={idx}
            onClick={() => onAnswer(idx)}
            className="text-left justify-start group"
          >
            <span className="mr-4 text-green-700 group-hover:text-white">[{idx + 1}]</span>
            {option}
          </TerminalButton>
        ))}
      </div>
    </div>
  );
};