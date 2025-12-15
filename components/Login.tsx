
import React, { useState } from 'react';
import { Recruiter } from '../types';

interface LoginProps {
  recruiters: Recruiter[];
  onRecruiterSelect: (recruiter: Recruiter) => void;
  onAdminLogin: () => void;
  onCancel: () => void;
}

export const Login: React.FC<LoginProps> = ({ recruiters, onRecruiterSelect, onAdminLogin, onCancel }) => {
  const [mode, setMode] = useState<'USER' | 'ADMIN'>('USER');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleAdminAuth = (e: React.FormEvent) => {
      e.preventDefault();
      if (password === 'admin2025') {
          onAdminLogin();
      } else {
          setError('Incorrect password');
          setPassword('');
      }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
        {/* Header Tabs */}
        <div className="flex border-b border-slate-200">
            <button 
                onClick={() => setMode('USER')}
                className={`flex-1 py-4 text-sm font-bold transition-colors ${mode === 'USER' ? 'bg-white text-[#0c0f74] border-b-2 border-[#0c0f74]' : 'bg-slate-50 text-slate-500 hover:text-slate-700'}`}
            >
                👤 Select Profile
            </button>
            <button 
                onClick={() => setMode('ADMIN')}
                className={`flex-1 py-4 text-sm font-bold transition-colors ${mode === 'ADMIN' ? 'bg-white text-[#0c0f74] border-b-2 border-[#0c0f74]' : 'bg-slate-50 text-slate-500 hover:text-slate-700'}`}
            >
                🛡️ Admin Access
            </button>
            <button onClick={onCancel} className="px-4 text-slate-400 hover:text-slate-600 bg-slate-50 border-l border-slate-200">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto custom-scrollbar">
            {mode === 'USER' ? (
                <div className="space-y-4">
                    <p className="text-center text-slate-500 text-sm mb-2">Select your name to manage your stats.</p>
                    <div className="grid grid-cols-1 gap-2">
                        {recruiters.map(r => (
                            <button
                                key={r.id}
                                onClick={() => onRecruiterSelect(r)}
                                className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 hover:border-indigo-500 hover:bg-indigo-50 transition-all text-left group"
                            >
                                <img src={r.avatar} alt={r.name} className="w-10 h-10 rounded-full bg-slate-100" />
                                <span className="font-bold text-slate-700 group-hover:text-[#0c0f74]">{r.name}</span>
                                <svg className="w-5 h-5 ml-auto text-slate-300 group-hover:text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
                            </button>
                        ))}
                    </div>
                </div>
            ) : (
                <form onSubmit={handleAdminAuth} className="space-y-6 pt-4">
                    <div className="text-center">
                        <p className="text-slate-500 text-sm">Enter the secret password to manage the race.</p>
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Password</label>
                        <input 
                            type="password" 
                            value={password}
                            onChange={(e) => { setPassword(e.target.value); setError(''); }}
                            className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                            placeholder="••••••••"
                            autoFocus
                        />
                        {error && <p className="text-red-500 text-xs font-bold mt-2 ml-1">{error}</p>}
                    </div>
                    <button 
                        type="submit"
                        className="w-full bg-[#0c0f74] text-white py-3 rounded-xl font-bold hover:bg-indigo-900 transition-colors shadow-lg shadow-indigo-900/20"
                    >
                        Login as Admin
                    </button>
                </form>
            )}
        </div>
      </div>
    </div>
  );
};
