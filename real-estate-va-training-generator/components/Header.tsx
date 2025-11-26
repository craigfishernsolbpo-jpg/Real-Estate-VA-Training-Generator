
import React from 'react';
import { SparkIcon } from './icons/SparkIcon';

export const Header: React.FC = () => {
  return (
    <header className="bg-white shadow-md">
      <div className="container mx-auto px-4 py-4 flex items-center justify-center">
        <SparkIcon className="w-8 h-8 text-blue-600 mr-3" />
        <h1 className="text-2xl md:text-3xl font-bold text-slate-800 tracking-tight">
          AI Training Generator <span className="text-blue-600">for Real Estate VAs</span>
        </h1>
      </div>
    </header>
  );
};
