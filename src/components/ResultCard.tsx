import React from 'react';
import { CandidateResult } from '../types';
import { Loader2, AlertCircle, FileText, User } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion } from 'framer-motion';

export const ResultCard: React.FC<{ result: CandidateResult }> = ({ result }) => {
  const isPending = result.status === 'pending';
  const isError = result.status === 'error';

  const getScoreColor = (score?: number) => {
    if (score === undefined) return 'text-slate-400 dark:text-slate-500 bg-slate-100 dark:bg-slate-800';
    if (score >= 80) return 'text-green-700 dark:text-green-400 bg-green-100 dark:bg-green-900/30 border-green-200 dark:border-green-800/50';
    if (score >= 60) return 'text-yellow-700 dark:text-yellow-400 bg-yellow-100 dark:bg-yellow-900/30 border-yellow-200 dark:border-yellow-800/50';
    return 'text-red-700 dark:text-red-400 bg-red-100 dark:bg-red-900/30 border-red-200 dark:border-red-800/50';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col h-full transition-colors"
    >
      <div className="p-5 border-b border-slate-100 dark:border-slate-800/50 flex justify-between items-start gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 mb-1">
            <FileText className="w-4 h-4 shrink-0" />
            <span className="truncate">{result.fileName}</span>
          </div>
          {isPending ? (
            <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 font-medium mt-2">
              <Loader2 className="w-5 h-5 animate-spin" />
              Analyzing CV...
            </div>
          ) : isError ? (
            <div className="flex items-center gap-2 text-red-600 dark:text-red-400 font-medium mt-2">
              <AlertCircle className="w-5 h-5" />
              Failed to process
            </div>
          ) : (
            <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <User className="w-5 h-5 text-slate-400" />
              {result.name || 'Unknown Candidate'}
            </h3>
          )}
        </div>
        
        {!isPending && !isError && (
          <div className={cn("flex flex-col items-center justify-center px-3 py-2 rounded-lg border", getScoreColor(result.score))}>
            <span className="text-xs font-bold uppercase tracking-wider opacity-80">Match</span>
            <span className="text-2xl font-black leading-none mt-1">{result.score}%</span>
          </div>
        )}
      </div>

      {!isPending && !isError && result.strengths && (
        <div className="p-5 flex-1 flex flex-col gap-4">
          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Key Strengths</h4>
            <div className="flex flex-wrap gap-2">
              {result.strengths.map((strength, i) => (
                <span key={i} className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border border-blue-100 dark:border-blue-800/50">
                  {strength}
                </span>
              ))}
            </div>
          </div>
          
          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Summary</h4>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {result.summary}
            </p>
          </div>
        </div>
      )}
      
      {isError && (
        <div className="p-5 flex-1 flex items-center justify-center text-sm text-slate-500 dark:text-slate-400 text-center">
          {result.errorMsg || "There was an error analyzing this CV. Please try again."}
        </div>
      )}
    </motion.div>
  );
}
