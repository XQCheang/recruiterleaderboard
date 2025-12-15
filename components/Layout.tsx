
import React from 'react';

interface LayoutProps {
  children: React.ReactNode;
  isAdmin: boolean;
  onLoginClick: () => void;
  onLogout: () => void;
  currentUserName?: string;
}

export const Layout: React.FC<LayoutProps> = ({ children, isAdmin, onLoginClick, onLogout, currentUserName }) => {
  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      <nav className="border-b border-indigo-900 bg-[#0c0f74] sticky top-0 z-40 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 text-white">
            <div className="flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-red-400"><path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"/></svg>
              <span className="font-bold text-xl tracking-tight hidden sm:block">Recruitment <span className="text-red-400">Race</span></span>
              <span className="font-bold text-xl tracking-tight block sm:hidden">Recruitment <span className="text-red-400">Race</span></span>
            </div>
            
            <div className="flex items-center gap-4">
              {currentUserName && (
                  <div className="hidden md:flex items-center gap-2 mr-2">
                      <span className="text-indigo-200 text-sm">Hello,</span>
                      <span className="font-bold">{currentUserName}</span>
                  </div>
              )}

              {isAdmin || currentUserName ? (
                <>
                  {isAdmin && (
                    <span className="hidden md:inline-block bg-amber-500/20 text-amber-300 border border-amber-500/50 px-2 py-1 rounded text-xs font-bold uppercase tracking-wider">
                        Admin Mode
                    </span>
                  )}
                  <button 
                    onClick={onLogout}
                    className="text-sm bg-indigo-800 hover:bg-indigo-700 text-indigo-100 px-3 py-1.5 rounded-lg transition-colors border border-indigo-700"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <button 
                  onClick={onLoginClick}
                  className="flex items-center gap-2 text-sm bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg transition-colors font-medium shadow-sm"
                >
                  Login / Select Profile
                </button>
              )}
            </div>
          </div>
        </div>
      </nav>
      <main className="flex-grow bg-slate-50">
        {children}
      </main>
      <footer className="border-t border-slate-200 py-6 text-center text-slate-400 text-sm bg-white">
        <p>© 2025 Recruitment Race. Happy Hunting!</p>
      </footer>
    </div>
  );
};
