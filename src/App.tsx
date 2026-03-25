/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Sun, Moon } from 'lucide-react';
import { Sidebar } from './components/Sidebar';
import { UploadArea } from './components/UploadArea';
import { ResultCard } from './components/ResultCard';
import { JobProfile, CandidateResult } from './types';
import { GoogleGenAI, Type } from '@google/genai';

// Initialize Gemini
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    name: { type: Type.STRING, description: "Candidate's full name" },
    score: { type: Type.NUMBER, description: "Match score from 0 to 100 based on how well they fit the job profile" },
    strengths: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Top 3-5 strengths or matching skills"
    },
    summary: { type: Type.STRING, description: "A brief 2-3 sentence summary of the candidate's fit for the role" }
  },
  required: ["name", "score", "strengths", "summary"]
};

const readFileAsBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export default function App() {
  const [profiles, setProfiles] = useState<JobProfile[]>(() => {
    const saved = localStorage.getItem('hr-profiles');
    return saved ? JSON.parse(saved) : [];
  });
  const [activeProfileId, setActiveProfileId] = useState<string | null>(profiles.length > 0 ? profiles[0].id : null);
  const [results, setResults] = useState<CandidateResult[]>(() => {
    const saved = localStorage.getItem('hr-results');
    return saved ? JSON.parse(saved) : [];
  });
  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      return document.documentElement.classList.contains('dark') ||
             window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  useEffect(() => {
    localStorage.setItem('hr-profiles', JSON.stringify(profiles));
  }, [profiles]);

  useEffect(() => {
    localStorage.setItem('hr-results', JSON.stringify(results));
  }, [results]);

  const handleAddProfile = (profileData: Omit<JobProfile, 'id'>) => {
    const newProfile = { ...profileData, id: Math.random().toString(36).substring(7) };
    setProfiles([...profiles, newProfile]);
    setActiveProfileId(newProfile.id);
  };

  const handleDeleteProfile = (id: string) => {
    setProfiles(profiles.filter(p => p.id !== id));
    if (activeProfileId === id) {
      setActiveProfileId(profiles.length > 1 ? profiles.find(p => p.id !== id)?.id || null : null);
    }
  };

  const activeProfile = profiles.find(p => p.id === activeProfileId);

  const handleUpload = async (files: File[]) => {
    if (!activeProfile) return;

    const newResults: CandidateResult[] = files.map(f => ({
      id: Math.random().toString(36).substring(7),
      profileId: activeProfile.id,
      fileName: f.name,
      status: 'pending'
    }));

    setResults(prev => [...newResults, ...prev]);

    // Process sequentially to avoid rate limits on free tier, 
    // but can be parallelized if needed.
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const resultId = newResults[i].id;

      try {
        const base64 = await readFileAsBase64(file);
        const mimeType = file.type || 'application/pdf';

        const prompt = `You are an expert HR recruiter. Evaluate this CV against the following job profile:
        Job Title: ${activeProfile.title}
        Required Experience: ${activeProfile.experience}
        Required Skills: ${activeProfile.skills}
        Job Description: ${activeProfile.description}

        Analyze the candidate's fit and provide the output in the requested JSON format.`;

        const response = await ai.models.generateContent({
          model: 'gemini-3-flash-preview',
          contents: [
            { inlineData: { data: base64, mimeType } },
            prompt
          ],
          config: {
            responseMimeType: "application/json",
            responseSchema: responseSchema,
            temperature: 0.2, // Low temperature for more analytical/consistent scoring
          }
        });

        const data = JSON.parse(response.text);

        setResults(prev => prev.map(r => r.id === resultId ? { ...r, status: 'success', ...data } : r));
      } catch (error) {
        console.error("Error processing CV:", error);
        setResults(prev => prev.map(r => r.id === resultId ? { ...r, status: 'error', errorMsg: error instanceof Error ? error.message : "Failed to process" } : r));
      }
    }
  };

  const activeProfileResults = results.filter(r => r.profileId === activeProfileId);

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-950 font-sans text-slate-900 dark:text-slate-100 overflow-hidden transition-colors">
      <Sidebar
        profiles={profiles}
        activeProfileId={activeProfileId}
        onSelectProfile={setActiveProfileId}
        onAddProfile={handleAddProfile}
        onDeleteProfile={handleDeleteProfile}
      />
      
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-8 py-6 shrink-0 flex justify-between items-start transition-colors">
          {activeProfile ? (
            <div>
              <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Screening for: {activeProfile.title}</h2>
              <div className="flex gap-4 mt-2 text-sm text-slate-500 dark:text-slate-400">
                {activeProfile.experience && (
                  <span className="flex items-center gap-1">
                    <span className="font-medium text-slate-700 dark:text-slate-300">Exp:</span> {activeProfile.experience}
                  </span>
                )}
                {activeProfile.skills && (
                  <span className="flex items-center gap-1">
                    <span className="font-medium text-slate-700 dark:text-slate-300">Skills:</span> {activeProfile.skills}
                  </span>
                )}
              </div>
            </div>
          ) : (
            <div>
              <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Welcome to AI HR Screener</h2>
              <p className="text-slate-500 dark:text-slate-400 mt-1">Create or select a job profile from the sidebar to start screening CVs.</p>
            </div>
          )}
          
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors"
            title="Toggle Dark Mode"
          >
            {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
        </header>

        <div className="flex-1 overflow-y-auto p-8">
          <div className="max-w-5xl mx-auto space-y-8">
            <UploadArea onUpload={handleUpload} disabled={!activeProfile} />
            
            {activeProfileResults.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-4 flex items-center justify-between">
                  <span>Screening Results</span>
                  <span className="text-sm font-normal text-slate-500 dark:text-slate-400 bg-slate-200 dark:bg-slate-800 px-2.5 py-0.5 rounded-full">
                    {activeProfileResults.length} Candidates
                  </span>
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {activeProfileResults.map(result => (
                    <ResultCard key={result.id} result={result} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
