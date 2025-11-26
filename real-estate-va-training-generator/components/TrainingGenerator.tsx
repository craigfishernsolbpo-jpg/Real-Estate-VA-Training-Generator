import React, { useState } from 'react';
import { GenerationMode, GroundingChunk, TrainingSection } from '../types';
import { generateTrainingContent } from '../services/geminiService';
import { generateTrainingPdf } from '../utils/pdfGenerator';
import { BoltIcon } from './icons/BoltIcon';
import { BrainIcon } from './icons/BrainIcon';
import { SearchIcon } from './icons/SearchIcon';
import { SparkIcon } from './icons/SparkIcon';
import { TrainingIcon } from './icons/TrainingIcon';
import { DownloadIcon } from './icons/DownloadIcon';

const TextWithLinks: React.FC<{ text: string }> = ({ text }) => {
  if (!text) return null;

  // Regex to find URLs
  const urlRegex = /(\b(https?|ftp|file):\/\/[-A-Z0-9+&@#\/%?=~_|!:,.;]*[-A-Z0-9+&@#\/%=~_|])/ig;
  const parts = text.split(urlRegex);

  return (
    <div className="whitespace-pre-wrap">
      {parts.map((part, index) => {
        if (part && part.match(urlRegex)) {
          return (
            <a
              key={index}
              href={part}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:underline break-words"
            >
              {part}
            </a>
          );
        }
        return <React.Fragment key={index}>{part}</React.Fragment>;
      })}
    </div>
  );
};

export const TrainingGenerator: React.FC = () => {
  const [topic, setTopic] = useState<string>('Managing leads inside Lofty CRM');
  const [context, setContext] = useState<string>('Focus on tagging, stages, and tasks.');
  const [mode, setMode] = useState<GenerationMode>(GenerationMode.Fast);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isDownloading, setIsDownloading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedContent, setGeneratedContent] = useState<TrainingSection[]>([]);
  const [sources, setSources] = useState<GroundingChunk[]>([]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic) {
      setError('Topic cannot be empty.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setGeneratedContent([]);
    setSources([]);

    try {
      const result = await generateTrainingContent(topic, context, mode);
      setGeneratedContent(result.sections);
      if (result.sources) {
        setSources(result.sources);
      }
    } catch (err: any) {
      setError(`An error occurred: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleDownloadPdf = async () => {
    if (!generatedContent.length) return;
    setIsDownloading(true);
    setError(null);
    try {
        await generateTrainingPdf(generatedContent, topic);
    } catch (err: any) {
        setError(`Failed to generate PDF: ${err.message}`);
    } finally {
        setIsDownloading(false);
    }
};


  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
      <div className="md:col-span-1 bg-white p-6 rounded-xl shadow-lg">
        <form onSubmit={handleSubmit}>
          <div className="space-y-6">
            <div>
              <label htmlFor="topic" className="block text-sm font-medium text-slate-700 mb-1">
                Training Topic
              </label>
              <input
                type="text"
                id="topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., Creating a Facebook Ad"
              />
            </div>
            <div>
              <label htmlFor="context" className="block text-sm font-medium text-slate-700 mb-1">
                Extra Context (Optional)
              </label>
              <textarea
                id="context"
                rows={4}
                value={context}
                onChange={(e) => setContext(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., Target audience: first-time homebuyers"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Generation Mode</label>
              <div className="space-y-2">
                <ModeSelector
                  label="Fast Mode"
                  description="Quick overviews with illustrative images."
                  icon={<BoltIcon />}
                  isSelected={mode === GenerationMode.Fast}
                  onClick={() => setMode(GenerationMode.Fast)}
                />
                <ModeSelector
                  label="Deep Dive"
                  description="Comprehensive, expert text for complex skills."
                  icon={<BrainIcon />}
                  isSelected={mode === GenerationMode.Deep}
                  onClick={() => setMode(GenerationMode.Deep)}
                />
                <ModeSelector
                  label="Up-to-Date"
                  description="Uses Google Search for authentic, current info."
                  icon={<SearchIcon />}
                  isSelected={mode === GenerationMode.Search}
                  onClick={() => setMode(GenerationMode.Search)}
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex justify-center items-center gap-2 bg-blue-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors disabled:bg-slate-400 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Generating...
                </>
              ) : (
                <>
                  <SparkIcon />
                  Generate Training
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      <div className="md:col-span-2">
        <div className="bg-white p-6 rounded-xl shadow-lg min-h-[60vh] relative">
          {generatedContent.length > 0 && !isLoading && (
            <div className="absolute top-4 right-4 z-10">
              <button
                onClick={handleDownloadPdf}
                disabled={isDownloading}
                className="flex items-center gap-2 bg-slate-600 text-white font-semibold py-2 px-3 rounded-lg hover:bg-slate-700 transition-colors disabled:bg-slate-400 disabled:cursor-not-allowed"
                title="Download as PDF"
              >
                {isDownloading ? (
                  <>
                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <DownloadIcon className="w-5 h-5" />
                    <span className="hidden sm:inline">Download PDF</span>
                  </>
                )}
              </button>
            </div>
           )}
          {isLoading && !generatedContent.length && (
             <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/80 backdrop-blur-sm rounded-xl">
               <SparkIcon className="w-16 h-16 text-blue-500 animate-pulse" />
               <p className="mt-4 text-slate-600 font-medium text-lg">Generating your training content...</p>
             </div>
          )}
          {error && <div className="text-red-600 bg-red-100 p-4 rounded-md">{error}</div>}
          {!isLoading && !generatedContent.length && !error && (
            <div className="text-center h-full flex flex-col justify-center items-center">
                <div className="bg-slate-200 p-4 rounded-full">
                    <TrainingIcon className="w-16 h-16 text-slate-500" />
                </div>
                <h2 className="mt-6 text-xl font-semibold text-slate-700">Your Training Content Will Appear Here</h2>
                <p className="mt-2 text-slate-500 max-w-sm">Fill out the topic and context, choose a mode, and click "Generate Training" to begin.</p>
            </div>
          )}
          
          <div className="space-y-6">
            {generatedContent.map((section, index) => (
              <div key={index} className="prose max-w-none prose-slate">
                <h3 className="text-lg font-semibold text-slate-800 border-b pb-2 mb-2 border-slate-200">{section.title}</h3>
                {section.title === 'Resources' && (
                  <p className="text-xs text-slate-500 italic -mt-2 mb-3">
                      Note: These AI-generated links are for reference. Please verify their current availability and content.
                  </p>
                )}
                {section.content.map((part, partIndex) => {
                  if (part.text) {
                    return <TextWithLinks key={partIndex} text={part.text} />;
                  }
                  if (part.image) {
                    return (
                      <div key={partIndex} className="my-4 flex justify-center">
                        <img 
                            src={part.image} 
                            alt={`Illustration for ${section.title}`} 
                            className="rounded-lg shadow-md border max-w-full md:max-w-md" 
                        />
                      </div>
                    );
                  }
                  return null;
                })}
              </div>
            ))}
             {sources.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold text-slate-800 border-b pb-2 mb-2 border-slate-200">Sources</h3>
                <ul className="list-disc pl-5 space-y-1">
                  {sources.map((source, index) => source.web && (
                    <li key={index}>
                      <a href={source.web.uri} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                        {source.web.title || source.web.uri}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

interface ModeSelectorProps {
  label: string;
  description: string;
  icon: React.ReactNode;
  isSelected: boolean;
  onClick: () => void;
}

const ModeSelector: React.FC<ModeSelectorProps> = ({ label, description, icon, isSelected, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className={`w-full text-left p-3 rounded-lg border-2 transition-all duration-200 ${
      isSelected ? 'border-blue-500 bg-blue-50' : 'border-slate-300 bg-white hover:border-slate-400'
    }`}
  >
    <div className="flex items-center">
      <div className={`mr-3 p-1 rounded-full ${isSelected ? 'text-blue-600' : 'text-slate-500'}`}>{icon}</div>
      <div>
        <p className={`font-semibold ${isSelected ? 'text-blue-800' : 'text-slate-800'}`}>{label}</p>
        <p className={`text-xs ${isSelected ? 'text-blue-700' : 'text-slate-500'}`}>{description}</p>
      </div>
    </div>
  </button>
);