// Streak management utilities
export const STREAK_KEY = 'aide_savings_streak';

export function getStreakData() {
  try {
    const data = localStorage.getItem(STREAK_KEY);
    if (!data) {
      return {
        currentStreak: 0,
        longestStreak: 0,
        lastSaveDate: null,
        streakHistory: []
      };
    }
    return JSON.parse(data);
  } catch (e) {
    return {
      currentStreak: 0,
      longestStreak: 0,
      lastSaveDate: null,
      streakHistory: []
    };
  }
}

export function saveStreakData(data) {
  try {
    localStorage.setItem(STREAK_KEY, JSON.stringify(data));
  } catch (e) {
    console.error('Failed to save streak data:', e);
  }
}

export function updateStreak(amount) {
  if (!amount || amount <= 0) return null;
  
  const today = new Date().toDateString();
  const streakData = getStreakData();
  
  // Check if user already saved today
  if (streakData.lastSaveDate === today) {
    return streakData; // Already saved today, no streak update
  }
  
  // Check if yesterday was saved (continuing streak)
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toDateString();
  
  if (streakData.lastSaveDate === yesterdayStr) {
    // Continue streak
    streakData.currentStreak += 1;
  } else if (streakData.lastSaveDate && streakData.lastSaveDate !== today) {
    // Streak broken, start new streak
    streakData.currentStreak = 1;
  } else {
    // First save ever
    streakData.currentStreak = 1;
  }
  
  // Update longest streak
  if (streakData.currentStreak > streakData.longestStreak) {
    streakData.longestStreak = streakData.currentStreak;
  }
  
  // Update last save date
  streakData.lastSaveDate = today;
  
  // Add to history
  streakData.streakHistory.push({
    date: today,
    amount: amount
  });
  
  // Keep only last 30 days of history
  if (streakData.streakHistory.length > 30) {
    streakData.streakHistory = streakData.streakHistory.slice(-30);
  }
  
  saveStreakData(streakData);
  return streakData;
}

export function checkStreakStatus() {
  const streakData = getStreakData();
  const today = new Date().toDateString();
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toDateString();
  
  // If last save was yesterday or earlier (not today), streak might be broken
  if (streakData.lastSaveDate && streakData.lastSaveDate !== today && streakData.lastSaveDate !== yesterdayStr) {
    // Streak broken
    return {
      ...streakData,
      currentStreak: 0,
      isBroken: true
    };
  }
  
  return streakData;
}

