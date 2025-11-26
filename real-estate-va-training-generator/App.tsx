
import React, { useState } from 'react';
import { TrainingGenerator } from './components/TrainingGenerator';
import { ImageEditor } from './components/ImageEditor';
import { Header } from './components/Header';
import { TrainingIcon } from './components/icons/TrainingIcon';
import { ImageIcon } from './components/icons/ImageIcon';

type ActiveTab = 'training' | 'image';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('training');

  const renderTabContent = () => {
    switch (activeTab) {
      case 'training':
        return <TrainingGenerator />;
      case 'image':
        return <ImageEditor />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 font-sans">
      <Header />
      <main className="container mx-auto p-4 md:p-8">
        <div className="max-w-5xl mx-auto">
          <div className="flex justify-center border-b border-slate-300 mb-8">
            <TabButton
              label="Training Generator"
              icon={<TrainingIcon />}
              isActive={activeTab === 'training'}
              onClick={() => setActiveTab('training')}
            />
            <TabButton
              label="AI Image Editor"
              icon={<ImageIcon />}
              isActive={activeTab === 'image'}
              onClick={() => setActiveTab('image')}
            />
          </div>
          {renderTabContent()}
        </div>
      </main>
    </div>
  );
};

interface TabButtonProps {
  label: string;
  icon: React.ReactNode;
  isActive: boolean;
  onClick: () => void;
}

const TabButton: React.FC<TabButtonProps> = ({ label, icon, isActive, onClick }) => {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-4 py-3 text-sm md:text-base font-medium transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-t-lg ${
        isActive
          ? 'border-b-2 border-blue-600 text-blue-600'
          : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200'
      }`}
    >
      {icon}
      <span className="hidden md:inline">{label}</span>
    </button>
  );
};

export default App;
