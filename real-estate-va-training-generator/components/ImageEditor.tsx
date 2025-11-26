
import React, { useState, useRef } from 'react';
import { editImage } from '../services/geminiService';
import { fileToBase64 } from '../utils/fileUtils';
import { UploadIcon } from './icons/UploadIcon';
import { SparkIcon } from './icons/SparkIcon';
import { ImageIcon } from './icons/ImageIcon';

export const ImageEditor: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('Add a retro filter');
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [originalMimeType, setOriginalMimeType] = useState<string | null>(null);
  const [editedImage, setEditedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('Please select a valid image file.');
        return;
      }
      setError(null);
      setEditedImage(null);
      setOriginalMimeType(file.type);
      const base64 = await fileToBase64(file);
      setOriginalImage(base64);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!originalImage || !originalMimeType) {
      setError('Please upload an image first.');
      return;
    }
    if (!prompt) {
      setError('Please enter an editing prompt.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setEditedImage(null);

    try {
      const result = await editImage(originalImage, originalMimeType, prompt);
      setEditedImage(`data:image/png;base64,${result}`);
    } catch (err: any) {
      setError(`An error occurred: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 md:p-8 rounded-xl shadow-lg">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <h2 className="text-xl font-bold mb-4 text-slate-800">1. Upload Your Image</h2>
          <div
            className="border-2 border-dashed border-slate-300 rounded-lg p-6 text-center cursor-pointer hover:border-blue-500 hover:bg-slate-50 transition-colors"
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImageUpload}
              accept="image/*"
              className="hidden"
            />
            {originalImage ? (
              <img src={`data:${originalMimeType};base64,${originalImage}`} alt="Original" className="max-h-64 mx-auto rounded-md shadow-md" />
            ) : (
              <div className="flex flex-col items-center text-slate-500">
                <UploadIcon className="w-12 h-12 mb-2" />
                <p className="font-semibold">Click to upload an image</p>
                <p className="text-sm">PNG, JPG, GIF, etc.</p>
              </div>
            )}
          </div>
        </div>

        <div>
          <form onSubmit={handleSubmit}>
            <h2 className="text-xl font-bold mb-4 text-slate-800">2. Describe Your Edit</h2>
            <div className="mb-4">
              <label htmlFor="prompt" className="block text-sm font-medium text-slate-700 mb-1">
                Edit Prompt
              </label>
              <input
                type="text"
                id="prompt"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., Make the sky purple"
              />
            </div>
            <button
              type="submit"
              disabled={isLoading || !originalImage}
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
                  Generate Image
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      <div className="mt-8 pt-8 border-t border-slate-200">
        <h2 className="text-xl font-bold mb-4 text-slate-800 text-center">3. View Result</h2>
        <div className="w-full aspect-square bg-slate-100 rounded-lg flex items-center justify-center">
            {isLoading && (
                 <div className="flex flex-col items-center justify-center text-slate-600">
                   <SparkIcon className="w-16 h-16 text-blue-500 animate-pulse" />
                   <p className="mt-4 font-medium text-lg">AI is working its magic...</p>
                 </div>
            )}
            {error && <div className="text-red-600 bg-red-100 p-4 rounded-md">{error}</div>}
            {editedImage && !isLoading && (
              <img src={editedImage} alt="Edited" className="max-w-full max-h-full object-contain rounded-md shadow-md" />
            )}
            {!editedImage && !isLoading && !error && (
              <div className="text-center text-slate-500">
                <ImageIcon className="w-16 h-16 mx-auto mb-4" />
                <p>Your edited image will appear here.</p>
              </div>
            )}
        </div>
      </div>
    </div>
  );
};
