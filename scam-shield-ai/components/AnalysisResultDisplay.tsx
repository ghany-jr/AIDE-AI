
import React from 'react';
import type { AnalysisResult } from '../types';
import { ShieldCheckIcon } from './icons/ShieldCheckIcon';
import { ShieldExclamationIcon } from './icons/ShieldExclamationIcon';
import { ShieldXIcon } from './icons/ShieldXIcon';

interface AnalysisResultDisplayProps {
  result: AnalysisResult;
}

export const AnalysisResultDisplay: React.FC<AnalysisResultDisplayProps> = ({ result }) => {
  const { classification, reason, advice } = result;

  const getClassificationStyles = () => {
    switch (classification) {
      case 'SCAM':
        return {
          bgColor: 'bg-red-900/50',
          borderColor: 'border-red-500/60',
          textColor: 'text-red-300',
          icon: <ShieldXIcon className="h-10 w-10" />,
          badgeColor: 'bg-red-500 text-white',
        };
      case 'SUSPICIOUS':
        return {
          bgColor: 'bg-yellow-900/50',
          borderColor: 'border-yellow-500/60',
          textColor: 'text-yellow-300',
          icon: <ShieldExclamationIcon className="h-10 w-10" />,
          badgeColor: 'bg-yellow-500 text-yellow-900',
        };
      case 'SAFE':
        return {
          bgColor: 'bg-green-900/50',
          borderColor: 'border-green-500/60',
          textColor: 'text-green-300',
          icon: <ShieldCheckIcon className="h-10 w-10" />,
          badgeColor: 'bg-green-500 text-white',
        };
      default:
        return {
          bgColor: 'bg-slate-800',
          borderColor: 'border-slate-600',
          textColor: 'text-slate-300',
          icon: <ShieldExclamationIcon className="h-10 w-10" />,
          badgeColor: 'bg-slate-500 text-white',
        };
    }
  };

  const styles = getClassificationStyles();

  return (
    <div className={`w-full p-6 rounded-xl border ${styles.borderColor} ${styles.bgColor} transition-all duration-500 animate-fade-in`}>
      <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
        <div className={`flex-shrink-0 ${styles.textColor}`}>
          {styles.icon}
        </div>
        <div className="text-center sm:text-left">
          <span className={`px-4 py-1 text-sm font-bold rounded-full ${styles.badgeColor}`}>
            {classification}
          </span>
          <p className="mt-3 text-lg text-gray-200 font-semibold">Reason</p>
          <p className="text-gray-300">{reason}</p>
        </div>
      </div>
      <div className="mt-6 pt-4 border-t border-slate-700">
        <h3 className="text-lg font-semibold text-gray-200">Recommended Action</h3>
        <p className="mt-1 text-gray-300">{advice}</p>
      </div>
      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.5s ease-out forwards;
        }
      `}</style>
    </div>
  );
};
