// Goal prediction utilities
export function calculatePredictedDate(goal, depositHistory = []) {
  if (!goal || goal.target <= goal.saved) {
    return null; // Already reached or invalid
  }
  
  const remaining = goal.target - goal.saved;
  
  // If we have deposit history, calculate average daily savings
  if (depositHistory.length > 0) {
    const totalDeposited = depositHistory.reduce((sum, d) => sum + d.amount, 0);
    const daysWithDeposits = depositHistory.length;
    const avgDaily = totalDeposited / daysWithDeposits;
    
    if (avgDaily > 0) {
      const daysNeeded = Math.ceil(remaining / avgDaily);
      const predictedDate = new Date();
      predictedDate.setDate(predictedDate.getDate() + daysNeeded);
      return {
        date: predictedDate,
        daysNeeded: daysNeeded,
        avgDaily: avgDaily,
        isAhead: false
      };
    }
  }
  
  // Fallback: use deadline to calculate required daily savings
  if (goal.deadline) {
    const deadline = new Date(goal.deadline);
    const today = new Date();
    const daysUntilDeadline = Math.ceil((deadline - today) / (1000 * 60 * 60 * 24));
    
    if (daysUntilDeadline > 0) {
      const requiredDaily = remaining / daysUntilDeadline;
      return {
        date: deadline,
        daysNeeded: daysUntilDeadline,
        requiredDaily: requiredDaily,
        isAhead: false
      };
    }
  }
  
  return null;
}

export function getGoalStatus(goal, depositHistory = []) {
  const progress = (goal.saved / goal.target) * 100;
  const prediction = calculatePredictedDate(goal, depositHistory);
  
  let status = {
    progress: progress,
    remaining: goal.target - goal.saved,
    message: '',
    isOnTrack: true,
    daysAhead: 0,
    daysBehind: 0
  };
  
  if (prediction && goal.deadline) {
    const deadline = new Date(goal.deadline);
    const daysUntilDeadline = Math.ceil((deadline - new Date()) / (1000 * 60 * 60 * 24));
    const daysDifference = daysUntilDeadline - prediction.daysNeeded;
    
    if (daysDifference > 0) {
      status.isOnTrack = true;
      status.daysAhead = daysDifference;
      status.message = `You're ${daysDifference} day${daysDifference > 1 ? 's' : ''} ahead of schedule! 🎉`;
    } else if (daysDifference < 0) {
      status.isOnTrack = false;
      status.daysBehind = Math.abs(daysDifference);
      status.message = `You're ${Math.abs(daysDifference)} day${Math.abs(daysDifference) > 1 ? 's' : ''} behind schedule. Keep saving! 💪`;
    } else {
      status.message = `You're right on track! 🎯`;
    }
  }
  
  return status;
}

