import React, { useState } from 'react';
import { QUIZ_QUESTIONS } from '../data';
import { motion, AnimatePresence } from 'motion/react';
import { Check, X, Award, RotateCcw, HelpCircle, ArrowRight, ShieldCheck } from 'lucide-react';

export default function QuizView() {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOptionIndex, setSelectedOptionIndex] = useState<number | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  const currentQuestion = QUIZ_QUESTIONS[currentQuestionIndex];

  const handleOptionSelect = (index: number) => {
    if (isSubmitted) return;
    setSelectedOptionIndex(index);
  };

  const handleCheckAnswer = () => {
    if (selectedOptionIndex === null || isSubmitted) return;
    
    setIsSubmitted(true);
    if (selectedOptionIndex === currentQuestion.correctIndex) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNextQuestion = () => {
    setSelectedOptionIndex(null);
    setIsSubmitted(false);

    if (currentQuestionIndex < QUIZ_QUESTIONS.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    } else {
      setQuizFinished(true);
    }
  };

  const resetQuiz = () => {
    setCurrentQuestionIndex(0);
    setSelectedOptionIndex(null);
    setIsSubmitted(false);
    setScore(0);
    setQuizFinished(false);
  };

  return (
    <div className="max-w-2xl mx-auto w-full">
      <AnimatePresence mode="wait">
        {!quizFinished ? (
          <motion.div
            key="quiz-card"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="bg-white rounded-[2px] border-2 border-brand-ink p-6 md:p-8 shadow-sm flex flex-col gap-6"
          >
            {/* Index Tracker */}
            <div className="flex justify-between items-center border-b border-brand-ink/10 pb-4">
              <span className="text-xs uppercase font-mono tracking-wider text-brand-sage font-bold">
                Question {currentQuestionIndex + 1} sur {QUIZ_QUESTIONS.length}
              </span>
              <span className="text-[10px] font-mono font-bold text-brand-ink bg-brand-panel px-3 py-1 border border-brand-ink/20 rounded-sm">
                Score actuel : {score} / {currentQuestionIndex}
              </span>
            </div>

            {/* Question Text */}
            <h3 className="font-serif font-bold text-brand-ink text-lg md:text-xl italic leading-snug">
              {currentQuestion.question}
            </h3>

            {/* Configured Options */}
            <div className="flex flex-col gap-3">
              {currentQuestion.options.map((option, idx) => {
                const isSelected = selectedOptionIndex === idx;
                const isCorrect = idx === currentQuestion.correctIndex;

                let optionClass = 'border-brand-ink/20 hover:border-brand-ink hover:bg-brand-panel ';
                let indicatorIcon = null;

                if (isSelected) {
                  optionClass = 'border-brand-ink bg-brand-panel text-brand-ink ';
                }

                if (isSubmitted) {
                  if (isCorrect) {
                    optionClass = 'border-brand-sage bg-brand-panel text-brand-ink font-medium ';
                    indicatorIcon = <Check className="w-4 h-4 text-brand-sage shrink-0" />;
                  } else if (isSelected) {
                    optionClass = 'border-brand-ink bg-brand-panel/40 text-brand-ink ';
                    indicatorIcon = <X className="w-4 h-4 text-brand-ink shrink-0" />;
                  } else {
                    optionClass = 'border-brand-ink/10 opacity-50 ';
                  }
                }

                return (
                  <button
                    key={idx}
                    disabled={isSubmitted}
                    onClick={() => handleOptionSelect(idx)}
                    className={`w-full text-left p-4 rounded-sm border text-sm flex items-start gap-4 transition-colors select-none font-sans ${optionClass} ${
                      !isSubmitted ? 'cursor-pointer active:scale-[0.99]' : 'cursor-default'
                    }`}
                  >
                    <span className={`w-6 h-6 rounded-sm border flex items-center justify-center shrink-0 font-mono font-bold text-xs ${
                      isSelected ? 'bg-brand-ink border-brand-ink text-white' :
                      isSubmitted && isCorrect ? 'bg-brand-sage border-brand-sage text-white' :
                      'border-brand-ink/20 text-brand-sage'
                    }`}>
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className="flex-1 pt-0.5 text-brand-ink">{option}</span>
                    {indicatorIcon}
                  </button>
                );
              })}
            </div>

            {/* Explanation & Validation button */}
            <div className="mt-2">
              <AnimatePresence>
                {isSubmitted && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="bg-brand-panel border border-brand-ink/20 rounded-sm p-4 text-xs text-brand-sage leading-relaxed mb-4"
                  >
                    <div className="font-serif font-bold italic uppercase flex items-center gap-1.5 text-brand-ink mb-2">
                      <ShieldCheck className="w-4 h-4 text-brand-sage" />
                      Note pédagogique :
                    </div>
                    {currentQuestion.explanation}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Action button */}
              {!isSubmitted ? (
                <button
                  disabled={selectedOptionIndex === null}
                  onClick={handleCheckAnswer}
                  className={`w-full py-3 px-4 rounded-sm flex items-center justify-center font-mono font-bold uppercase text-xs tracking-wider transition-colors select-none ${
                    selectedOptionIndex === null
                      ? 'bg-brand-panel text-brand-sage border border-brand-ink/20 cursor-not-allowed'
                      : 'bg-brand-ink hover:bg-brand-sage text-white shadow-sm cursor-pointer'
                  }`}
                >
                  Vérifier la réponse
                </button>
              ) : (
                <button
                  onClick={handleNextQuestion}
                  className="w-full py-3 px-4 bg-brand-ink hover:bg-brand-sage text-white font-mono font-bold uppercase text-xs tracking-wider rounded-sm flex items-center justify-center gap-2 transition-colors select-none cursor-pointer"
                >
                  {currentQuestionIndex < QUIZ_QUESTIONS.length - 1 ? (
                    <>
                      Question suivante
                      <ArrowRight className="w-4 h-4" />
                    </>
                  ) : (
                    'Terminer et voir mon score'
                  )}
                </button>
              )}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="score-card"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="bg-white rounded-sm border-2 border-brand-ink p-8 md:p-10 shadow-sm flex flex-col items-center text-center gap-6"
          >
            <div className="w-16 h-16 rounded-sm bg-brand-panel border border-brand-ink flex items-center justify-center text-brand-ink select-none">
              <Award className="w-8 h-8 stroke-[1.5]" />
            </div>

            <div>
              <h3 className="font-serif font-bold text-brand-ink text-2xl mb-2 uppercase italic tracking-tight">
                Évaluation Terminée
              </h3>
              <p className="text-xs text-brand-sage leading-relaxed max-w-md">
                Vous avez achevé la session de contrôle d'assimilation des enjeux de régulation hydraulique.
              </p>
            </div>

            {/* Score circle */}
            <div className="my-2 bg-brand-panel border border-brand-ink/20 rounded-sm py-6 px-12 text-center">
              <span className="text-[10px] uppercase font-mono font-bold text-brand-sage tracking-widest">
                Rapport de Réussite
              </span>
              <div className="text-3xl font-serif font-bold text-brand-ink mt-2">
                <span className="text-brand-sage">{score}</span> / {QUIZ_QUESTIONS.length}
              </div>
              <div className="text-[11px] text-brand-sage mt-3 font-serif italic">
                {score === QUIZ_QUESTIONS.length ? '🏆 Mention Très Bien - Aménagement d\'Origine rétabli.' : 
                 score >= 3 ? '👏 Solides compétences d\'hydrologue d\'État.' : 
                 '📈 Révisez les fiches profils de lits pour parfaire vos bases.'}
              </div>
            </div>

            <button
              onClick={resetQuiz}
              className="px-6 py-3 bg-white hover:bg-brand-panel text-brand-ink border-2 border-brand-ink font-mono font-bold uppercase text-xs rounded-sm flex items-center gap-1.5 transition-all cursor-pointer select-none"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Relancer l'évaluation
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
