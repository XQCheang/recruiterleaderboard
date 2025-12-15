
import { Recruiter, Applicant, CampaignConfig, ApplicantCategory } from '../types';

const STORAGE_KEY = 'recruitment_race_year_end_v1';
const CONFIG_KEY = 'recruitment_race_config_v1';

// The specific list of recruiters for the campaign
const TEAM_ROSTER = [
  'Alice Chen',
  'Bob Smith',
  'Charlie Davis',
  'Diana Prince',
  'Evan Wright',
  'Fiona Gallagher',
  'George Miller',
  'Hannah Lee',
  'Ivan Petrov',
  'Jessica Wu'
];

// Default to current month if not set
const getDefaultConfig = (): CampaignConfig => {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1; // 1-12
  const lastDay = new Date(year, month, 0).getDate();
  
  // Format YYYY-MM-DD
  const fmt = (n: number) => n.toString().padStart(2, '0');
  
  return {
    startDate: `${year}-${fmt(month)}-01`,
    endDate: `${year}-${fmt(month)}-${lastDay}`
  };
};

export const getCampaignConfig = (): CampaignConfig => {
  const stored = localStorage.getItem(CONFIG_KEY);
  if (stored) {
    return JSON.parse(stored);
  }
  const def = getDefaultConfig();
  localStorage.setItem(CONFIG_KEY, JSON.stringify(def));
  return def;
};

export const saveCampaignConfig = (config: CampaignConfig) => {
  localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
};

// Helper to generate fake data within the campaign period
const generateCampaignData = (name: string, id: string): Recruiter => {
  const apps: Applicant[] = [];
  const config = getCampaignConfig();
  
  // Random score for bots/initial state
  const count = Math.floor(Math.random() * 40) + 5; 
  
  const start = new Date(config.startDate).getTime();
  const end = new Date(config.endDate).getTime();

  for (let i = 0; i < count; i++) {
    const randomTime = start + Math.random() * (end - start);
    const date = new Date(randomTime);
    
    // Randomly assign category
    const rand = Math.random();
    let category: ApplicantCategory = 'OTHER';
    if (rand > 0.6) category = 'MANDARIN';
    else if (rand > 0.3) category = 'NON_MANDARIN';

    apps.push({
      id: `app-${id}-${i}`,
      email: `candidate${i}@example.com`,
      name: `Candidate ${i}`,
      appliedDate: date.toISOString(),
      source: 'LinkedIn',
      category,
      actionType: 'APPLY'
    });
  }

  return {
    id,
    name,
    company: 'Talent Team',
    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`, // Using DiceBear for consistent avatars
    applicants: apps,
    weeklyCount: 0,
    isBot: false // Treat everyone as a real user potnetially
  };
};

const saveData = (data: Recruiter[]) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

export const getStoredData = (): Recruiter[] => {
  const stored = localStorage.getItem(STORAGE_KEY);
  let data: Recruiter[] = [];

  if (stored) {
    data = JSON.parse(stored);
  } else {
    // Initialize with the roster if empty
    data = TEAM_ROSTER.map((name, idx) => 
      generateCampaignData(name, `recruiter-${idx}`)
    );
    // CRITICAL: Save defaults immediately so subsequent reads (like in delete) use the same dataset
    saveData(data);
  }

  // Backward compatibility migration:
  // Convert old isMandarin boolean to category string if needed
  // Ensure actionType is set
  return data.map(r => ({
      ...r,
      weeklyCount: r.weeklyCount !== undefined ? r.weeklyCount : 0,
      applicants: r.applicants.map((app: any) => {
          let category = app.category;
          if (!category) {
             const isMan = app.isMandarin === true;
             category = isMan ? 'MANDARIN' : 'NON_MANDARIN';
          }
          return {
              ...app,
              category,
              actionType: app.actionType || 'APPLY'
          } as Applicant;
      })
  }));
};

export const loginUser = (id: string): Recruiter | null => {
  const all = getStoredData();
  return all.find(r => r.id === id) || null;
};

export const addNewRecruiter = (name: string): Recruiter => {
  const all = getStoredData();
  const id = `recruiter-${Date.now()}`; // Unique ID based on timestamp
  
  const newRecruiter: Recruiter = {
    id,
    name,
    company: 'Talent Team',
    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}`,
    applicants: [],
    weeklyCount: 0,
    isBot: false
  };

  all.push(newRecruiter);
  saveData(all);
  return newRecruiter;
};

export const deleteRecruiter = (id: string): boolean => {
  const all = getStoredData();
  const filtered = all.filter(r => r.id !== id);
  
  // If lengths are same, we didn't delete anything
  if (filtered.length === all.length) return false; 
  
  saveData(filtered);
  return true;
};

export const updateRecruiterName = (id: string, newName: string): boolean => {
  const all = getStoredData();
  const index = all.findIndex(r => r.id === id);
  if (index === -1) return false;
  
  all[index].name = newName;
  // Update avatar to match new name for consistency
  all[index].avatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(newName)}`;
  
  saveData(all);
  return true;
};

const createApplicants = (count: number, startCount: number, dateStr?: string, category: ApplicantCategory = 'OTHER', actionType: 'APPLY' | 'DROP' = 'APPLY'): Applicant[] => {
    // Create date at noon local time to avoid timezone boundary issues
    let dateObj = new Date();
    if (dateStr) {
      const [y, m, d] = dateStr.split('-').map(Number);
      // Construct date using local time
      dateObj = new Date(y, m - 1, d, 12, 0, 0);
    }

    const newApps: Applicant[] = [];
    const sourceLabel = 'Portal Sync';
    
    let prefix = 'O';
    if (category === 'MANDARIN') prefix = 'M';
    if (category === 'NON_MANDARIN') prefix = 'NM';
    if (actionType === 'DROP') prefix = 'DROP';

    for (let i = 0; i < count; i++) {
      newApps.push({
        id: `sync-${Date.now()}-${i}-${prefix}`,
        email: `candidate.${Date.now()}.${i}.${prefix}@portal-sync.com`,
        name: `Candidate ${startCount + i + 1} (${prefix})`,
        appliedDate: dateObj.toISOString(),
        source: sourceLabel,
        category,
        actionType
      });
    }
    return newApps;
};

/**
 * Syncs the absolute counts for Mandarin, Non-Mandarin, Total Apply, and Drop Resume.
 */
export const syncCategoryCounts = (
    recruiterId: string, 
    mandarinTotal: number, 
    nonMandarinTotal: number, 
    grandTotalApply: number,
    dropResumeTotal: number,
    targetDateStr?: string
): Recruiter | null => {
  const all = getStoredData();
  const index = all.findIndex(r => r.id === recruiterId);
  if (index === -1) return null;

  const recruiter = all[index];
  
  // 1. Handle Drop Resumes
  const currentDrops = recruiter.applicants.filter(a => a.actionType === 'DROP');
  let finalDrops = [...currentDrops];
  const diffDrops = dropResumeTotal - currentDrops.length;
  
  if (diffDrops > 0) {
      // Add more drops
      const newDrops = createApplicants(diffDrops, recruiter.applicants.length, targetDateStr, 'OTHER', 'DROP');
      finalDrops = [...finalDrops, ...newDrops];
  } else if (diffDrops < 0) {
      // Remove drops
      finalDrops = finalDrops.slice(0, dropResumeTotal);
  }

  // 2. Handle Applies (Mandarin / Non-Mandarin / Other)
  const currentApplies = recruiter.applicants.filter(a => !a.actionType || a.actionType === 'APPLY');
  
  // Calculate needed 'Other' count for Apply
  let neededOther = grandTotalApply - mandarinTotal - nonMandarinTotal;
  if (neededOther < 0) neededOther = 0;

  // Separate existing applies
  const currentMandarin = currentApplies.filter(a => a.category === 'MANDARIN');
  const currentNonMandarin = currentApplies.filter(a => a.category === 'NON_MANDARIN');
  const currentOther = currentApplies.filter(a => a.category === 'OTHER');

  // Calc Diffs
  const diffM = mandarinTotal - currentMandarin.length;
  const diffNM = nonMandarinTotal - currentNonMandarin.length;
  const diffO = neededOther - currentOther.length;

  let finalMandarin = [...currentMandarin];
  let finalNonMandarin = [...currentNonMandarin];
  let finalOther = [...currentOther];

  // Adjust Mandarin
  if (diffM > 0) {
      const newM = createApplicants(diffM, recruiter.applicants.length + 100, targetDateStr, 'MANDARIN', 'APPLY');
      finalMandarin = [...finalMandarin, ...newM];
  } else if (diffM < 0) {
      finalMandarin = finalMandarin.slice(0, mandarinTotal);
  }

  // Adjust Non-Mandarin
  if (diffNM > 0) {
      const newNM = createApplicants(diffNM, recruiter.applicants.length + 1000, targetDateStr, 'NON_MANDARIN', 'APPLY');
      finalNonMandarin = [...finalNonMandarin, ...newNM];
  } else if (diffNM < 0) {
      finalNonMandarin = finalNonMandarin.slice(0, nonMandarinTotal);
  }

  // Adjust Other
  if (diffO > 0) {
      const newO = createApplicants(diffO, recruiter.applicants.length + 2000, targetDateStr, 'OTHER', 'APPLY');
      finalOther = [...finalOther, ...newO];
  } else if (diffO < 0) {
      finalOther = finalOther.slice(0, neededOther);
  }

  // Combine Drop + Apply
  recruiter.applicants = [...finalDrops, ...finalMandarin, ...finalNonMandarin, ...finalOther];

  all[index] = recruiter;
  saveData(all);
  return recruiter;
};


// Helper to filter score by campaign date
export const getRecruiterCampaignScore = (recruiter: Recruiter, config: CampaignConfig): number => {
    const start = new Date(config.startDate).getTime();
    const end = new Date(config.endDate).getTime();
    const endOfDay = new Date(end);
    endOfDay.setHours(23, 59, 59, 999);
    
    // Only count 'APPLY' towards the main campaign score if not specified otherwise
    return recruiter.applicants.filter(app => {
        const appTime = new Date(app.appliedDate).getTime();
        const isApply = !app.actionType || app.actionType === 'APPLY';
        return appTime >= start && appTime <= endOfDay.getTime() && isApply;
    }).length;
};

// Get breakdown for UI
export const getRecruiterSplitScore = (recruiter: Recruiter, config: CampaignConfig) => {
    const start = new Date(config.startDate).getTime();
    const end = new Date(config.endDate).getTime();
    const endOfDay = new Date(end);
    endOfDay.setHours(23, 59, 59, 999);

    const validApps = recruiter.applicants.filter(app => {
        const appTime = new Date(app.appliedDate).getTime();
        return appTime >= start && appTime <= endOfDay.getTime();
    });

    const drops = validApps.filter(a => a.actionType === 'DROP');
    const applies = validApps.filter(a => !a.actionType || a.actionType === 'APPLY');

    return {
        totalApply: applies.length,
        mandarinApply: applies.filter(a => a.category === 'MANDARIN').length,
        nonMandarinApply: applies.filter(a => a.category === 'NON_MANDARIN').length,
        otherApply: applies.filter(a => a.category === 'OTHER').length,
        dropResume: drops.length
    };
};
