
import React, { useState, useEffect, useMemo } from 'react';
import { Recruiter, CampaignConfig } from '../types';
import { 
  getStoredData, 
  syncCategoryCounts, 
  updateRecruiterName, 
  addNewRecruiter, 
  deleteRecruiter, 
  getCampaignConfig, 
  saveCampaignConfig,
  getRecruiterSplitScore 
} from '../services/storage';

interface DashboardProps {
  currentUser: Recruiter | null;
  isAdmin: boolean;
  onRefreshData: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ currentUser, isAdmin, onRefreshData }) => {
  const [allRecruiters, setAllRecruiters] = useState<Recruiter[]>([]);
  const [config, setConfig] = useState<CampaignConfig>({ startDate: '', endDate: '' });
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'UPDATE' | 'CREATE' | 'CAMPAIGN'>('UPDATE');
  const [loading, setLoading] = useState(false);

  // Selected for editing
  const [selectedRecruiterId, setSelectedRecruiterId] = useState<string | null>(null);
  
  // Form Inputs
  const [formName, setFormName] = useState('');
  
  // Stats Inputs
  const [formTotalApply, setFormTotalApply] = useState(0);
  const [formMandarinApply, setFormMandarinApply] = useState(0);
  const [formNonMandarinApply, setFormNonMandarinApply] = useState(0);
  const [formDropResume, setFormDropResume] = useState(0);

  // Campaign Form Inputs
  const [formStartDate, setFormStartDate] = useState('');
  const [formEndDate, setFormEndDate] = useState('');

  // Load Data
  useEffect(() => {
    const data = getStoredData();
    setAllRecruiters(data);
    setConfig(getCampaignConfig());
  }, []); 

  // Derived state for leaderboard
  const leaderboard = useMemo(() => {
    const scored = allRecruiters.map(r => {
      const split = getRecruiterSplitScore(r, config);
      return { ...r, stats: split };
    });
    // Sort by Total Apply Descending
    return scored.sort((a, b) => b.stats.totalApply - a.stats.totalApply);
  }, [allRecruiters, config]);

  const handleOpenUpdate = (recruiter: Recruiter) => {
    const stats = getRecruiterSplitScore(recruiter, config);
    setSelectedRecruiterId(recruiter.id);
    setFormName(recruiter.name);
    setFormTotalApply(stats.totalApply);
    setFormMandarinApply(stats.mandarinApply);
    setFormNonMandarinApply(stats.nonMandarinApply);
    setFormDropResume(stats.dropResume);
    setModalType('UPDATE');
    setIsModalOpen(true);
  };

  const handleOpenCreate = () => {
    setFormName('');
    setModalType('CREATE');
    setIsModalOpen(true);
  };

  const handleOpenCampaignEdit = () => {
    setFormStartDate(config.startDate);
    setFormEndDate(config.endDate);
    setModalType('CAMPAIGN');
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // Simulate small delay for UX
    await new Promise(r => setTimeout(r, 300));

    if (modalType === 'CREATE') {
      if (formName.trim()) {
        addNewRecruiter(formName);
      }
    } else if (modalType === 'UPDATE' && selectedRecruiterId) {
      updateRecruiterName(selectedRecruiterId, formName);
      syncCategoryCounts(
          selectedRecruiterId, 
          formMandarinApply, 
          formNonMandarinApply, 
          formTotalApply, 
          formDropResume
      );
    } else if (modalType === 'CAMPAIGN') {
      const newConfig = { startDate: formStartDate, endDate: formEndDate };
      saveCampaignConfig(newConfig);
      setConfig(newConfig);
    }

    // Refresh local state immediately
    handleCloseModal();
    onRefreshData();
  };

  const handleDelete = (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to delete ${name}? This cannot be undone.`)) {
      const success = deleteRecruiter(id);
      if (success) {
        onRefreshData();
      } else {
        alert("Failed to delete. Recruiter not found.");
      }
    }
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    const parts = dateStr.split('-');
    if (parts.length === 3) {
       const date = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
       return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    }
    return dateStr;
  };

  const getModalTitle = () => {
    switch (modalType) {
      case 'CREATE': return 'Add New Recruiter';
      case 'UPDATE': return 'Update Recruiter Stats';
      case 'CAMPAIGN': return 'Edit Campaign Duration';
      default: return '';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header Area */}
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
           <div className="flex items-center gap-3">
             <h2 className="text-3xl font-bold text-[#0c0f74]">Leaderboard</h2>
             {currentUser && (
               <span className="px-3 py-1 bg-green-100 text-green-700 text-sm font-bold rounded-full border border-green-200">
                 Logged in as {currentUser.name}
               </span>
             )}
           </div>
           <p className="text-slate-500 mt-1 mb-2">Tracking "Drop Resume" and "Apply" challenges.</p>
           
           <div className="flex flex-wrap gap-2">
            {config.startDate && (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-indigo-50 text-[#0c0f74] text-sm font-bold rounded-lg border border-indigo-100 shadow-sm group relative">
                <svg className="w-4 h-4 text-[#0c0f74]/70" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                <span>{formatDate(config.startDate)} — {formatDate(config.endDate)}</span>
                {isAdmin && (
                  <button 
                    onClick={handleOpenCampaignEdit}
                    className="ml-2 p-1 rounded-md hover:bg-indigo-100 text-indigo-400 hover:text-indigo-700 transition-colors"
                    title="Edit Campaign Dates"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                  </button>
                )}
              </div>
            )}
            
           </div>
        </div>
        
        {isAdmin && (
           <div className="flex gap-2">
             <button 
               onClick={handleOpenCreate}
               type="button"
               className="bg-[#0c0f74] hover:bg-indigo-900 text-white px-4 py-2 rounded-lg font-medium shadow-md transition-colors flex items-center gap-2"
             >
               <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
               Add Recruiter
             </button>
           </div>
        )}
      </div>

      {/* Leaderboard Table */}
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#0c0f74] text-white">
                <th className="py-4 px-6 text-sm font-bold uppercase tracking-wider w-16 text-center">Rank</th>
                <th className="py-4 px-6 text-sm font-bold uppercase tracking-wider">Recruiter</th>
                <th className="py-4 px-6 text-sm font-bold uppercase tracking-wider text-right bg-indigo-900/30">Drop Resume</th>
                <th className="py-4 px-6 text-sm font-bold uppercase tracking-wider text-right">Apply (Mandarin)</th>
                <th className="py-4 px-6 text-sm font-bold uppercase tracking-wider text-right">Apply (Non-Man)</th>
                <th className="py-4 px-6 text-sm font-bold uppercase tracking-wider text-right text-amber-300">Total Apply</th>
                {isAdmin && <th className="py-4 px-6 text-sm font-bold uppercase tracking-wider text-center w-24">Action</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {leaderboard.map((recruiter, index) => (
                <tr 
                  key={recruiter.id} 
                  className={`
                    transition-colors 
                    ${index === 0 ? 'bg-yellow-50/50' : ''}
                    ${currentUser?.id === recruiter.id ? 'bg-blue-50/80 border-l-4 border-blue-500' : 'hover:bg-slate-50'}
                  `}
                >
                  <td className="py-4 px-6 text-center">
                    {index === 0 ? (
                      <div className="w-8 h-8 rounded-full bg-yellow-400 text-yellow-900 flex items-center justify-center font-bold mx-auto shadow-sm">1</div>
                    ) : index === 1 ? (
                      <div className="w-8 h-8 rounded-full bg-slate-300 text-slate-700 flex items-center justify-center font-bold mx-auto shadow-sm">2</div>
                    ) : index === 2 ? (
                      <div className="w-8 h-8 rounded-full bg-amber-700 text-amber-100 flex items-center justify-center font-bold mx-auto shadow-sm">3</div>
                    ) : (
                      <span className="text-slate-400 font-bold">#{index + 1}</span>
                    )}
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      <img src={recruiter.avatar} alt={recruiter.name} className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200" />
                      <div>
                        <div className="font-bold text-slate-900 flex items-center gap-2">
                          {recruiter.name}
                          {currentUser?.id === recruiter.id && <span className="text-xs bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded">You</span>}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6 text-right font-medium text-slate-800 bg-slate-50/50">
                    {recruiter.stats.dropResume}
                  </td>
                  <td className="py-4 px-6 text-right font-medium text-slate-600">
                    {recruiter.stats.mandarinApply}
                  </td>
                  <td className="py-4 px-6 text-right font-medium text-slate-600">
                    {recruiter.stats.nonMandarinApply}
                  </td>
                  <td className="py-4 px-6 text-right">
                    <span className="text-xl font-bold text-[#0c0f74]">{recruiter.stats.totalApply}</span>
                  </td>
                  {isAdmin && (
                    <td className="py-4 px-6 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button 
                          onClick={() => handleOpenUpdate(recruiter)}
                          type="button"
                          className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                          title="Edit"
                        >
                          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                        </button>
                        <button 
                          onClick={() => handleDelete(recruiter.id, recruiter.name)}
                          type="button"
                          className="delete-btn p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors group"
                          title="Delete"
                        >
                           <svg className="w-5 h-5 pointer-events-none group-hover:scale-110 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
              {leaderboard.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">
                    No recruiters found. Add one to start the race!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-fade-in flex flex-col max-h-[90vh]">
            <div className="bg-[#0c0f74] px-6 py-4 flex justify-between items-center flex-shrink-0">
              <h3 className="text-white font-bold text-lg">
                {getModalTitle()}
              </h3>
              <button onClick={handleCloseModal} type="button" className="text-indigo-200 hover:text-white">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto custom-scrollbar">
              
              {/* Recruiter Name Field - Shared for CREATE and UPDATE */}
              {(modalType === 'CREATE' || modalType === 'UPDATE') && (
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">Recruiter Name</label>
                  <input 
                    type="text" 
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-4 py-2.5 text-slate-900 focus:ring-2 focus:ring-[#0c0f74] focus:border-transparent outline-none"
                    placeholder="e.g. John Doe"
                  />
                </div>
              )}

              {/* Stats Fields - Only for UPDATE */}
              {modalType === 'UPDATE' && (
                <div className="space-y-4">
                    {/* Drop Resume Challenge */}
                    <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                        <p className="text-xs font-bold text-blue-800 uppercase tracking-wider mb-2">Drop Resume Challenge</p>
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1">Total Dropped Resumes</label>
                            <input 
                                type="number" 
                                min="0"
                                value={formDropResume}
                                onChange={(e) => setFormDropResume(Number(e.target.value))}
                                className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-[#0c0f74] outline-none"
                            />
                        </div>
                    </div>

                    {/* Apply Challenge */}
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-4">
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Apply Challenge</p>
                        
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1">Mandarin</label>
                                <input 
                                    type="number" 
                                    min="0"
                                    value={formMandarinApply}
                                    onChange={(e) => setFormMandarinApply(Number(e.target.value))}
                                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-[#0c0f74] outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1">Non-Mandarin</label>
                                <input 
                                    type="number" 
                                    min="0"
                                    value={formNonMandarinApply}
                                    onChange={(e) => setFormNonMandarinApply(Number(e.target.value))}
                                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-[#0c0f74] outline-none"
                                />
                            </div>
                        </div>

                        <div className="pt-2 border-t border-slate-200">
                            <label className="block text-sm font-bold text-[#0c0f74] mb-1">Total Apply (Official Count)</label>
                            <div className="flex items-center gap-2">
                                <input 
                                    type="number" 
                                    min="0"
                                    value={formTotalApply}
                                    onChange={(e) => setFormTotalApply(Number(e.target.value))}
                                    className="w-full bg-indigo-50 border border-indigo-200 rounded-lg px-3 py-2 text-lg font-bold text-[#0c0f74] focus:ring-2 focus:ring-[#0c0f74] outline-none"
                                />
                            </div>
                            <p className="text-xs text-slate-400 mt-1">
                                Manually set the Total Apply count. If Total &gt; (Mandarin + Non-Mandarin), the difference is categorized as "Other".
                            </p>
                        </div>
                    </div>
                </div>
              )}

              {/* Campaign Date Fields - Only for CAMPAIGN */}
              {modalType === 'CAMPAIGN' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1">Start Date</label>
                    <input 
                      type="date" 
                      required
                      value={formStartDate}
                      onChange={(e) => setFormStartDate(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-4 py-2.5 text-slate-900 focus:ring-2 focus:ring-[#0c0f74] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1">End Date</label>
                    <input 
                      type="date" 
                      required
                      value={formEndDate}
                      onChange={(e) => setFormEndDate(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-4 py-2.5 text-slate-900 focus:ring-2 focus:ring-[#0c0f74] outline-none"
                    />
                  </div>
                  <div className="bg-amber-50 p-3 rounded-lg border border-amber-200 text-amber-800 text-xs">
                    <strong>Note:</strong> Changing dates will only count applicants that fall within the new range. No data is deleted, but leaderboard scores will recalculate.
                  </div>
                </div>
              )}

              <div className="pt-4 flex gap-3">
                  <button 
                  type="button" 
                  onClick={handleCloseModal}
                  className="flex-1 py-3 px-4 bg-white border border-slate-300 text-slate-700 font-bold rounded-xl hover:bg-slate-50 transition-colors"
                  >
                  Cancel
                  </button>
                  <button 
                  type="submit" 
                  disabled={loading}
                  className="flex-1 py-3 px-4 bg-[#0c0f74] text-white font-bold rounded-xl hover:bg-indigo-900 transition-colors shadow-lg shadow-indigo-900/20 disabled:opacity-70 flex justify-center"
                  >
                  {loading ? (
                      <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                  ) : (
                      'Save Changes'
                  )}
                  </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
