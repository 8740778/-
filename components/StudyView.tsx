import React from 'react';
import { StudyModule, Difficulty } from '../types';
import { TerminalButton, TerminalHeader, AsciiDisplay } from './TerminalUI';
import { BookOpen, ArrowLeft, Play, FileText } from 'lucide-react';

interface StudyMenuViewProps {
  modules: StudyModule[];
  onSelectModule: (module: StudyModule) => void;
  onBack: () => void;
}

export const StudyMenuView: React.FC<StudyMenuViewProps> = ({ modules, onSelectModule, onBack }) => {
  return (
    <div className="space-y-6 animate-fadeIn">
      <TerminalHeader title="基礎訓練マニュアル (MAN PAGE)" subtitle="各レイヤーの挙動・RFC仕様・生存術" />
      
      <div className="grid grid-cols-1 gap-4">
        {modules.map((mod) => (
          <button
            key={mod.id}
            onClick={() => onSelectModule(mod)}
            className="group flex flex-col md:flex-row items-start md:items-center gap-4 p-4 border border-green-800 hover:bg-green-900/30 hover:border-green-500 transition-all text-left w-full"
          >
            <div className="bg-green-900/50 p-3 rounded group-hover:bg-green-500 group-hover:text-black transition-colors">
              <BookOpen className="w-6 h-6" />
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-bold text-green-400 group-hover:text-green-300 mb-1">
                {mod.title}
              </h3>
              <p className="text-green-700 text-sm group-hover:text-green-500">
                {mod.description}
              </p>
            </div>
            <div className="text-green-800 text-xs font-mono border border-green-900 px-2 py-1 group-hover:text-green-400">
              SEC: {mod.chapters.length}
            </div>
          </button>
        ))}
      </div>

      <div className="pt-4 border-t border-green-900">
        <TerminalButton onClick={onBack}>
          <ArrowLeft className="w-4 h-4" /> 戻る
        </TerminalButton>
      </div>
    </div>
  );
};

interface StudyContentViewProps {
  module: StudyModule;
  onBack: () => void;
  onStartQuiz: (difficulty: Difficulty) => void;
}

export const StudyContentView: React.FC<StudyContentViewProps> = ({ module, onBack, onStartQuiz }) => {
  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="border-b border-green-800 pb-2 flex justify-between items-center sticky top-0 bg-[#050505] z-10 py-2">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-green-600" />
          <span className="font-bold text-lg text-green-500">{module.title}</span>
        </div>
        <button onClick={onBack} className="text-green-700 hover:text-green-400 text-sm underline">
          [ 閉じる ]
        </button>
      </div>

      <div className="space-y-12">
        {module.chapters.map((chapter, idx) => (
          <section key={idx} className="space-y-4">
            <div className="flex items-center gap-2 text-green-400 border-l-4 border-green-700 pl-3">
              <FileText className="w-4 h-4" />
              <h3 className="text-lg font-bold">{chapter.title}</h3>
            </div>
            
            <div className="text-green-100 leading-relaxed whitespace-pre-wrap font-mono text-sm md:text-base pl-2 md:pl-4 opacity-90">
              {chapter.content.trim()}
            </div>

            {chapter.asciiArt && (
              <div className="pl-2 md:pl-4">
                <AsciiDisplay content={chapter.asciiArt} />
              </div>
            )}
          </section>
        ))}
      </div>

      <div className="mt-12 p-6 border-2 border-green-600 bg-green-900/10 rounded text-center space-y-4">
        <h4 className="text-xl font-bold text-green-400 animate-pulse">訓練準備完了</h4>
        <p className="text-green-200">
          マニュアルの確認終了。実戦（ドリル）にて理解度を証明せよ。
        </p>
        <div className="flex justify-center gap-4">
          <TerminalButton onClick={onBack} className="border-green-800 text-green-700">
             まだ読む
          </TerminalButton>
          <TerminalButton onClick={() => onStartQuiz(module.id)}>
             <Play className="w-4 h-4" /> 演習開始 ({module.id})
          </TerminalButton>
        </div>
      </div>
    </div>
  );
};
