import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from '../i18n/useTranslation';
import { db } from '../firebase';
import { doc, getDoc, setDoc, updateDoc, collection, query, where, getDocs, serverTimestamp } from 'firebase/firestore';
import { useToast, ToastContainer } from './Toast';
import { ChallengeSkeleton } from './LoadingSkeleton';
import './DailyChallenge.css';

// Simple inline ChallengeCard to avoid import issues
const ChallengeCard = ({ challenge, onClick }) => {
  if (!challenge) return <div>No challenge data</div>;
  
  const progress = challenge.type === 'savings' 
    ? Math.min(100, Math.round(((challenge.progress || 0) / (challenge.target || 100)) * 100))
    : challenge.completed ? 100 : 0;
  
  return (
    <div 
      className="challenge-card" 
      onClick={onClick}
      style={{
        background: 'linear-gradient(180deg, rgba(255, 255, 255, 0.04), rgba(255, 255, 255, 0.02))',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        borderRadius: '16px',
        padding: '20px',
        cursor: 'pointer',
        minHeight: '200px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      {challenge.image && (
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '120px',
          backgroundImage: `url(${challenge.image})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          opacity: 0.3,
          zIndex: 0
        }} />
      )}
      <div style={{position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', gap: '8px'}}>
        <div style={{fontSize: '40px'}}>{challenge.icon}</div>
        <div style={{fontSize: '18px', fontWeight: 700, color: '#e6eef8'}}>{challenge.name}</div>
        <div style={{fontSize: '13px', color: '#b8c5d1'}}>{challenge.description}</div>
      </div>
      {challenge.type === 'savings' && (
        <div style={{fontSize: '13px', color: '#00d4ff', fontWeight: 600, position: 'relative', zIndex: 1}}>
          ₦{(challenge.progress || 0).toLocaleString()} / ₦{challenge.target.toLocaleString()}
        </div>
      )}
      <div style={{display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '6px 12px', background: 'rgba(123, 97, 255, 0.15)', borderRadius: '20px', fontSize: '12px', fontWeight: 600, color: '#a5b4fc', width: 'fit-content', position: 'relative', zIndex: 1}}>
        <span>⭐</span>
        <span>+{challenge.reward.points} points</span>
      </div>
      <div style={{position: 'absolute', bottom: '16px', right: '16px', width: '64px', height: '64px', borderRadius: '50%', background: `conic-gradient(#00d4ff 0%, #7b61ff ${progress}%, rgba(255,255,255,0.1) ${progress}%, rgba(255,255,255,0.1) 100%)`, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2}}>
        <div style={{width: '48px', height: '48px', borderRadius: '50%', background: 'rgba(15, 23, 42, 0.9)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: 700, color: '#e6eef8'}}>
          {progress}%
        </div>
      </div>
    </div>
  );
};

const CHALLENGE_TEMPLATES = [
  {
    id: 'daily_save_100',
    name: 'Daily Saver',
    description: 'Save ₦100 today',
    type: 'savings',
    target: 100,
    reward: { points: 10, badge: 'daily_saver' },
    icon: '💰',
    image: '/daily-saver.jpg'
  },
  {
    id: 'daily_no_spend',
    name: 'No-Spend Day',
    description: 'Avoid non-essential spending today',
    type: 'no_spend',
    target: 1,
    reward: { points: 15, badge: 'no_spend_master' },
    icon: '🚫',
    image: '/no-spend-sprint.jpg'
  },
  {
    id: 'daily_quiz',
    name: 'Scam Shield Quiz',
    description: 'Complete today\'s scam awareness quiz',
    type: 'quiz',
    target: 1,
    reward: { points: 20, badge: 'shield_learner' },
    icon: '🛡️',
    image: '/scam-shield.jpg'
  },
  {
    id: 'daily_tip',
    name: 'Learn a Tip',
    description: 'Read today\'s financial tip',
    type: 'learning',
    target: 1,
    reward: { points: 5, badge: 'knowledge_seeker' },
    icon: '📚',
    image: '/learn-a-tip.jpg'
  }
];

export default function DailyChallenge({ user, depositHistory, onDeposit }) {
  const { t } = useTranslation();
  const { toasts, showToast, removeToast } = useToast();
  
  // Initialize with challenges immediately to prevent blank screen
  const initialChallenges = (() => {
    try {
      const today = new Date().toDateString();
      const mapped = CHALLENGE_TEMPLATES.map(template => ({
        ...template,
        date: today,
        status: 'active',
        progress: template.type === 'savings' ? 0 : 0,
        completed: false
      }));
      return mapped;
    } catch (error) {
      console.error('Error creating initial challenges:', error);
      return [];
    }
  })();
  
  const [challenges, setChallenges] = useState(initialChallenges);
  const [selectedChallenge, setSelectedChallenge] = useState(null);
  const [userPoints, setUserPoints] = useState(0);
  const [userBadges, setUserBadges] = useState([]);
  const [loading, setLoading] = useState(false);

  // Define createLocalChallenges as useCallback so it can be used in dependencies
  const createLocalChallenges = useCallback(() => {
    const today = new Date().toDateString();
    const localChallenges = CHALLENGE_TEMPLATES.map(template => ({
      ...template,
      date: today,
      status: 'active',
      progress: template.type === 'savings' ? 0 : 0,
      completed: false
    }));
    setChallenges(localChallenges);
    setLoading(false);
  }, []);

  // Auto-update savings challenge progress from deposits
  useEffect(() => {
    if (depositHistory.length > 0 && challenges.length > 0) {
      const today = new Date().toDateString();
      const savingsChallenge = challenges.find(c => c.type === 'savings' && c.date === today);
      
      if (savingsChallenge && !savingsChallenge.completed) {
        // Calculate today's total deposits
        const todayDeposits = depositHistory.filter(d => {
          const depositDate = new Date(d.timestamp || d.date);
          return depositDate.toDateString() === today;
        });
        
        const todayTotal = todayDeposits.reduce((sum, d) => sum + d.amount, 0);
        
        if (todayTotal > (savingsChallenge.progress || 0)) {
          const difference = todayTotal - (savingsChallenge.progress || 0);
          // Update progress directly
          setChallenges(prev => prev.map(c => 
            c.id === savingsChallenge.id 
              ? { ...c, progress: todayTotal }
              : c
          ));
        }
      }
    }
  }, [depositHistory, challenges]);

  const createTodayChallenges = useCallback(async () => {
    if (!user?.uid || !db) {
      return;
    }

    const today = new Date().toDateString();
    const newChallenges = CHALLENGE_TEMPLATES.map(template => ({
      ...template,
      date: today,
      status: 'active',
      progress: 0,
      completed: false,
      joinedAt: serverTimestamp()
    }));

    try {
      const batch = [];
      newChallenges.forEach(challenge => {
        const docRef = doc(db, 'users', user.uid, 'dailyChallenges', challenge.id);
        batch.push(setDoc(docRef, challenge));
      });
      await Promise.all(batch);
      setChallenges(newChallenges);
      setLoading(false);
    } catch (error) {
      console.error('Error creating challenges:', error);
      createLocalChallenges();
    }
  }, [user?.uid, db, createLocalChallenges]);

  const loadChallenges = useCallback(async () => {
    // If no user or no db, skip Firestore loading (already have local challenges)
    if (!user?.uid || !db) {
      return;
    }
    
    try {
      const today = new Date().toDateString();
      const challengesRef = collection(db, 'users', user.uid, 'dailyChallenges');
      const q = query(challengesRef, where('date', '==', today));
      const snapshot = await getDocs(q);
      
      if (snapshot.empty) {
        // Create today's challenges in Firestore
        await createTodayChallenges();
      } else {
        const userChallenges = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        // Update with Firestore data if available
        if (userChallenges.length > 0) {
          setChallenges(userChallenges);
        }
        setLoading(false);
      }
    } catch (error) {
      console.error('Error loading challenges from Firestore:', error);
      // Keep local challenges, don't overwrite
    }
  }, [user?.uid, db, createTodayChallenges]);

  useEffect(() => {
    // Always create challenges immediately (local mode)
    createLocalChallenges();
    
    // Then try to load from Firestore if available
    if (user?.uid) {
      loadChallenges();
      loadUserStats();
    } else {
      // Reset points if no user
      setUserPoints(0);
      setUserBadges([]);
    }
  }, [user?.uid, createLocalChallenges, loadChallenges]);


  const loadUserStats = async () => {
    if (!user?.uid) return;
    
    // Load from localStorage first (for immediate display)
    try {
      const savedPoints = localStorage.getItem(`aide_points_${user.uid}`);
      const savedBadges = localStorage.getItem(`aide_badges_${user.uid}`);
      if (savedPoints) {
        setUserPoints(parseInt(savedPoints, 10));
      }
      if (savedBadges) {
        setUserBadges(JSON.parse(savedBadges));
      }
    } catch (e) {
      console.error('Error loading stats from localStorage:', e);
    }
    
    // Then try to load from Firestore (authoritative source)
    if (db) {
      try {
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists()) {
          const data = userDoc.data();
          const points = data.points || 0;
          const badges = data.badges || [];
          setUserPoints(points);
          setUserBadges(badges);
          // Update localStorage
          localStorage.setItem(`aide_points_${user.uid}`, points.toString());
          localStorage.setItem(`aide_badges_${user.uid}`, JSON.stringify(badges));
        }
      } catch (error) {
        console.error('Error loading user stats from Firestore:', error);
      }
    }
  };

  const handleChallengeAction = useCallback(async (challenge, actionType, value = 0) => {
    if (!user?.uid) return;

    try {
      const today = new Date().toDateString();
      const challengeRef = db ? doc(db, 'users', user.uid, 'dailyChallenges', challenge.id) : null;
      
      let newProgress = challenge.progress || 0;
      let completed = challenge.completed;

      if (actionType === 'deposit' && challenge.type === 'savings') {
        newProgress += value;
        completed = newProgress >= challenge.target;
        
        // Trigger onDeposit callback to add to actual goal
        if (onDeposit) {
          onDeposit(value);
        }
      } else if (actionType === 'checkin' && challenge.type === 'no_spend') {
        newProgress = 1;
        completed = true;
      } else if (actionType === 'complete' && (challenge.type === 'quiz' || challenge.type === 'learning')) {
        newProgress = 1;
        completed = true;
      }

      const updateData = {
        progress: newProgress,
        completed,
        status: completed ? 'completed' : 'active',
        lastActionAt: new Date().toISOString()
      };

      if (challengeRef && db) {
        try {
          await updateDoc(challengeRef, {
            ...updateData,
            lastActionAt: serverTimestamp()
          });
        } catch (error) {
          console.error('Error updating challenge in Firestore:', error);
          // Continue with local update
        }
      }

      // Update local state
      setChallenges(prev => prev.map(c => 
        c.id === challenge.id 
          ? { ...c, ...updateData }
          : c
      ));

      // Award points and badge if completed (only if it wasn't already completed)
      if (completed && !challenge.completed) {
        // Use the updated challenge data for awarding
        const updatedChallenge = { ...challenge, ...updateData };
        await awardCompletion(updatedChallenge);
      }

      // Update selected challenge if modal is open
      setSelectedChallenge(prev => {
        if (prev?.id === challenge.id) {
          return { ...challenge, ...updateData };
        }
        return prev;
      });
    } catch (error) {
      console.error('Error updating challenge:', error);
    }
  }, [user?.uid, onDeposit, db]);

  const awardCompletion = async (challenge) => {
    if (!user?.uid) return;

    try {
      // Get current points and badges
      let currentPoints = userPoints;
      let currentBadges = [...userBadges];
      
      // Try to get from Firestore if available
      if (db) {
        try {
          const userRef = doc(db, 'users', user.uid);
          const userDoc = await getDoc(userRef);
          if (userDoc.exists()) {
            const data = userDoc.data();
            currentPoints = data.points || 0;
            currentBadges = data.badges || [];
          }
        } catch (e) {
          console.error('Error reading from Firestore, using local state:', e);
        }
      }
      
      // Calculate new points and badges
      const newPoints = currentPoints + challenge.reward.points;
      const newBadges = [...currentBadges, challenge.reward.badge];
      const uniqueBadges = [...new Set(newBadges)]; // Remove duplicates
      
      // Update local state immediately (for instant UI feedback)
      setUserPoints(newPoints);
      setUserBadges(uniqueBadges);
      
      // Save to localStorage immediately
      localStorage.setItem(`aide_points_${user.uid}`, newPoints.toString());
      localStorage.setItem(`aide_badges_${user.uid}`, JSON.stringify(uniqueBadges));
      
      // Try to save to Firestore (if available)
      if (db) {
        try {
          const userRef = doc(db, 'users', user.uid);
          await updateDoc(userRef, {
            points: newPoints,
            badges: uniqueBadges
          });
        } catch (error) {
          console.error('Error updating points in Firestore:', error);
          // Points are already saved to localStorage, so user won't lose them
        }
      }
      
      // Dispatch event to update points globally
      window.dispatchEvent(new CustomEvent('pointsUpdated', {
        detail: { points: newPoints, badges: uniqueBadges }
      }));
      
      // Show success toast
      showToast(
        `🎉 Challenge completed! You earned ${challenge.reward.points} points!`,
        'success'
      );
    } catch (error) {
      console.error('Error awarding completion:', error);
      showToast('Error awarding points. Please try again.', 'error');
    }
  };



  // Always render something visible
  return (
    <>
      <ToastContainer toasts={toasts} removeToast={removeToast} />
      <div className="daily-challenges" style={{width: '100%', minHeight: '400px', padding: '20px'}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:20}}>
        <div>
          <div style={{fontSize:20,fontWeight:800,color:'#e6eef8',marginBottom:4}}>
            {t('challenges.dailyChallenges') || 'Daily Challenges'}
          </div>
          <div style={{fontSize:14,color:'#b8c5d1',fontWeight:500}}>
            {t('challenges.completeForRewards') || 'Complete challenges to earn points and badges!'}
          </div>
        </div>
        <div style={{display:'flex',alignItems:'center',gap:12}}>
          <div style={{textAlign:'right'}}>
            <div style={{fontSize:12,color:'#9aa6b2'}}>Points</div>
            <div style={{fontSize:20,fontWeight:700,color:'#00d4ff'}}>{userPoints}</div>
          </div>
          {userBadges.length > 0 && (
            <div style={{textAlign:'right'}}>
              <div style={{fontSize:12,color:'#9aa6b2'}}>Badges</div>
              <div style={{fontSize:20,fontWeight:700,color:'#7b61ff'}}>{userBadges.length}</div>
            </div>
          )}
        </div>
      </div>

      <div className="challenges-grid" style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '16px', minHeight: '200px'}}>
        {loading ? (
          <>
            <ChallengeSkeleton />
            <ChallengeSkeleton />
            <ChallengeSkeleton />
            <ChallengeSkeleton />
          </>
        ) : challenges.length === 0 ? (
          <div style={{gridColumn: '1 / -1', textAlign: 'center', padding: 60, color: '#9aa6b2'}}>
            <div style={{fontSize: 48, marginBottom: 16}}>📝</div>
            <div style={{fontSize: 18, fontWeight: 700, marginBottom: 8, color: '#e6eef8'}}>No challenges yet</div>
            <div style={{fontSize: 14, marginBottom: 20}}>Creating your daily challenges...</div>
            <button 
              className="button-primary" 
              onClick={() => {
                const today = new Date().toDateString();
                const newChallenges = CHALLENGE_TEMPLATES.map(template => ({
                  ...template,
                  date: today,
                  status: 'active',
                  progress: template.type === 'savings' ? 0 : 0,
                  completed: false
                }));
                setChallenges(newChallenges);
                setLoading(false);
              }}
              aria-label="Create daily challenges"
            >
              Create Challenges Now
            </button>
          </div>
        ) : (
          challenges.map((challenge) => (
            <ChallengeCard
              key={challenge.id}
              challenge={challenge}
              onClick={() => setSelectedChallenge(challenge)}
            />
          ))
        )}
      </div>

      {selectedChallenge && (
        <ChallengeDetailModal
          challenge={selectedChallenge}
          onClose={() => setSelectedChallenge(null)}
          onAction={handleChallengeAction}
          onDeposit={onDeposit}
          userPoints={userPoints}
          userBadges={userBadges}
        />
      )}
    </div>
    </>
  );
}

function ChallengeProgressRing({ progress, challenge }) {
  const [animatedProgress, setAnimatedProgress] = useState(0);
  
  useEffect(() => {
    const targetProgress = progress;
    if (Math.abs(animatedProgress - targetProgress) > 1) {
      const timer = setTimeout(() => {
        setAnimatedProgress(prev => {
          if (prev < targetProgress) {
            return Math.min(prev + 3, targetProgress);
          } else if (prev > targetProgress) {
            return Math.max(prev - 3, targetProgress);
          }
          return prev;
        });
      }, 20);
      return () => clearTimeout(timer);
    } else {
      setAnimatedProgress(targetProgress);
    }
  }, [progress, animatedProgress]);
  
  return (
    <div className="challenge-progress-ring-large">
      <div 
        style={{
          background: `conic-gradient(
            #00d4ff 0%,
            #7b61ff ${animatedProgress}%,
            rgba(255,255,255,0.1) ${animatedProgress}%,
            rgba(255,255,255,0.1) 100%
          )`,
          transition: 'background 0.3s ease'
        }}
      >
        <div>{Math.round(animatedProgress)}%</div>
      </div>
    </div>
  );
}

function ChallengeDetailModal({ challenge, onClose, onAction, onDeposit, userPoints, userBadges }) {
  const { t } = useTranslation();
  const [depositAmount, setDepositAmount] = useState('');
  const [quizAnswers, setQuizAnswers] = useState({});

  const handleDeposit = () => {
    const amount = Number(depositAmount);
    if (amount > 0) {
      onAction(challenge, 'deposit', amount);
      if (onDeposit) {
        onDeposit(amount);
      }
      setDepositAmount('');
    }
  };

  const handleCheckIn = () => {
    onAction(challenge, 'checkin');
  };

  const handleQuizComplete = () => {
    onAction(challenge, 'complete');
  };

  const handleLearningComplete = () => {
    onAction(challenge, 'complete');
  };

  const progress = challenge.type === 'savings' 
    ? Math.min(100, Math.round((challenge.progress / challenge.target) * 100))
    : challenge.completed ? 100 : 0;

  return (
    <div className="challenge-modal-overlay" onClick={onClose}>
      <div className="challenge-modal" onClick={(e) => e.stopPropagation()}>
        <div className="challenge-modal-header">
          <div>
            <div className="challenge-modal-icon">{challenge.icon}</div>
            <h2>{challenge.name}</h2>
            <p>{challenge.description}</p>
          </div>
          <button className="challenge-modal-close" onClick={onClose}>×</button>
        </div>

        <div className="challenge-modal-body">
          <div className="challenge-progress-section">
            <ChallengeProgressRing 
              progress={progress} 
              challenge={challenge}
            />
            {challenge.type === 'savings' && (
              <div className="challenge-progress-text">
                ₦{(challenge.progress || 0).toLocaleString()} / ₦{challenge.target.toLocaleString()}
              </div>
            )}
          </div>

          {!challenge.completed && (
            <div className="challenge-action-section">
              {challenge.type === 'savings' && (
                <div>
                  <input
                    type="number"
                    className="input"
                    placeholder="Enter amount"
                    value={depositAmount}
                    onChange={(e) => setDepositAmount(e.target.value)}
                  />
                  <button className="button-primary" onClick={handleDeposit} style={{marginTop:8,width:'100%'}}>
                    Add Deposit
                  </button>
                </div>
              )}

              {challenge.type === 'no_spend' && (
                <button className="button-primary" onClick={handleCheckIn} style={{width:'100%'}}>
                  ✓ Mark Today as No-Spend
                </button>
              )}

              {challenge.type === 'quiz' && (
                <div>
                  <div style={{marginBottom:12,color:'#e6eef8'}}>
                    <strong>Question:</strong> Which of these is a common scam tactic?
                  </div>
                  <div style={{display:'flex',flexDirection:'column',gap:8}}>
                    <button className="input" onClick={handleQuizComplete}>A) Urgent payment requests</button>
                    <button className="input" onClick={handleQuizComplete}>B) Free money offers</button>
                    <button className="input" onClick={handleQuizComplete}>C) Both A and B</button>
                  </div>
                </div>
              )}

              {challenge.type === 'learning' && (
                <div>
                  <div style={{padding:16,background:'rgba(123,97,255,0.1)',borderRadius:12,marginBottom:12}}>
                    <strong>💡 Today's Tip:</strong>
                    <p style={{marginTop:8,color:'#b8c5d1'}}>
                      Building an emergency fund of 3-6 months expenses is one of the best financial habits you can develop!
                    </p>
                  </div>
                  <button className="button-primary" onClick={handleLearningComplete} style={{width:'100%'}}>
                    ✓ Mark as Read
                  </button>
                </div>
              )}
            </div>
          )}

          {challenge.completed && (
            <div className="challenge-completed">
              <div style={{fontSize:48,marginBottom:16}}>🎉</div>
              <div style={{fontSize:20,fontWeight:700,color:'#00d4ff',marginBottom:8}}>
                Challenge Completed!
              </div>
              <div style={{color:'#b8c5d1'}}>
                You earned {challenge.reward.points} points!
              </div>
            </div>
          )}

          <div className="challenge-reward-info">
            <div>
              <strong>Reward:</strong> +{challenge.reward.points} points
            </div>
            {challenge.reward.badge && (
              <div>
                <strong>Badge:</strong> {challenge.reward.badge}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

