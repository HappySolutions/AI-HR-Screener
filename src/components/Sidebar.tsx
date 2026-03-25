import React, { useState } from 'react';
import { Plus, Briefcase, Trash2, X } from 'lucide-react';
import { JobProfile } from '../types';
import { cn } from '../lib/utils';

interface SidebarProps {
  profiles: JobProfile[];
  activeProfileId: string | null;
  onSelectProfile: (id: string) => void;
  onAddProfile: (profile: Omit<JobProfile, 'id'>) => void;
  onDeleteProfile: (id: string) => void;
}

export function Sidebar({ profiles, activeProfileId, onSelectProfile, onAddProfile, onDeleteProfile }: SidebarProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [newProfile, setNewProfile] = useState({ title: '', experience: '', skills: '', description: '' });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProfile.title) return;
    onAddProfile(newProfile);
    setNewProfile({ title: '', experience: '', skills: '', description: '' });
    setIsAdding(false);
  };

  return (
    <div className="w-80 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 h-screen flex flex-col border-r border-slate-200 dark:border-slate-800 shrink-0 transition-colors">
      <div className="p-6 border-b border-slate-200 dark:border-slate-800">
        <h1 className="text-xl font-bold flex items-center gap-2">
          <Briefcase className="w-6 h-6 text-blue-500 dark:text-blue-400" />
          AI HR Screener
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Smart CV Evaluation</p>
      </div>

      <div className="p-4 flex-1 overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Job Profiles</h2>
          <button
            onClick={() => setIsAdding(true)}
            className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded text-slate-500 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors"
            title="Add Profile"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {isAdding && (
          <form onSubmit={handleAdd} className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-4 rounded-lg mb-4 space-y-3">
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-sm font-medium text-slate-800 dark:text-slate-200">New Profile</h3>
              <button type="button" onClick={() => setIsAdding(false)} className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              type="text"
              placeholder="Job Title (e.g. Frontend Dev)"
              className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500 dark:text-slate-100"
              value={newProfile.title}
              onChange={e => setNewProfile({ ...newProfile, title: e.target.value })}
              required
            />
            <input
              type="text"
              placeholder="Experience (e.g. 3-5 years)"
              className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500 dark:text-slate-100"
              value={newProfile.experience}
              onChange={e => setNewProfile({ ...newProfile, experience: e.target.value })}
            />
            <input
              type="text"
              placeholder="Skills (comma separated)"
              className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500 dark:text-slate-100"
              value={newProfile.skills}
              onChange={e => setNewProfile({ ...newProfile, skills: e.target.value })}
            />
            <textarea
              placeholder="Brief Description"
              className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500 resize-none h-20 dark:text-slate-100"
              value={newProfile.description}
              onChange={e => setNewProfile({ ...newProfile, description: e.target.value })}
            />
            <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded py-2 text-sm font-medium transition-colors">
              Save Profile
            </button>
          </form>
        )}

        <div className="space-y-2">
          {profiles.length === 0 && !isAdding && (
            <p className="text-sm text-slate-500 text-center py-4">No profiles yet. Create one to start.</p>
          )}
          {profiles.map(profile => (
            <div
              key={profile.id}
              onClick={() => onSelectProfile(profile.id)}
              className={cn(
                "group p-3 rounded-lg cursor-pointer transition-all border",
                activeProfileId === profile.id
                  ? "bg-blue-50 dark:bg-blue-900/30 border-blue-200 dark:border-blue-500/50"
                  : "bg-white dark:bg-slate-800/50 border-slate-200 dark:border-transparent hover:bg-slate-50 dark:hover:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
              )}
            >
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-medium text-sm text-slate-800 dark:text-slate-200">{profile.title}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">{profile.skills}</p>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteProfile(profile.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 dark:text-slate-500 hover:text-red-500 dark:hover:text-red-400 transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
