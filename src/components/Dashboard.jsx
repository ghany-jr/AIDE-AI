import React, {useState, useEffect} from 'react'
import { useNavigate } from 'react-router-dom'
import OnboardingTour from './OnboardingTour'
import UserProfile from './UserProfile'
import AddGoalModal from './AddGoalModal'
import { useTranslation } from '../i18n/useTranslation'
import LanguageSwitcher from './LanguageSwitcher'
import { updateStreak, checkStreakStatus, getStreakData } from '../utils/streakManager'
import { calculatePredictedDate, getGoalStatus } from '../utils/goalPredictor'
import { useToast, ToastContainer } from './Toast'
import TransactionLog from './TransactionLog'
import DailyChallenge from './DailyChallenge'
import LessonGrid from './LessonGrid'
import { db } from '../firebase'

// Simple icon components for tabs
const BudgetIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
    <line x1="16" y1="2" x2="16" y2="6"/>
    <line x1="8" y1="2" x2="8" y2="6"/>
    <line x1="3" y1="10" x2="21" y2="10"/>
  </svg>
)

const ShieldIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
  </svg>
)

const TrophyIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M6 9H4a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V11a2 2 0 0 0-2-2h-2"/>
    <path d="M6 1v8m6-4V1m6 4v4"/>
    <circle cx="12" cy="15" r="4"/>
  </svg>
)

function GoalCard({goal, onAdd, t, onDelete, depositHistory}){
  const [val,setVal]=useState('')
  const [showConfetti, setShowConfetti] = useState(false)
  const [animatedProgress, setAnimatedProgress] = useState(0)
  const progress = Math.min(100, Math.round((goal.saved/goal.target)*100));
  
  // Animate progress ring to match actual progress
  React.useEffect(() => {
    const targetProgress = progress;
    if (Math.abs(animatedProgress - targetProgress) > 1) {
      const timer = setTimeout(() => {
        setAnimatedProgress(prev => {
          if (prev < targetProgress) {
            return Math.min(prev + 2, targetProgress);
          } else if (prev > targetProgress) {
            return Math.max(prev - 2, targetProgress);
          }
          return prev;
        });
      }, 20);
      return () => clearTimeout(timer);
    } else if (progress === 100 && animatedProgress >= 99 && !showConfetti) {
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 3000);
    }
  }, [progress, animatedProgress, showConfetti]);
  
  // Calculate prediction
  let prediction = null;
  let status = { message: '', isOnTrack: true };
  try {
    prediction = calculatePredictedDate(goal, depositHistory);
    status = getGoalStatus(goal, depositHistory);
  } catch (e) {
    console.error('Error calculating goal status:', e);
  }
  
  return (
    <div className='goal-card' style={{position:'relative'}}>
      {showConfetti && (
        <div className="confetti-container">
          {[...Array(50)].map((_, i) => (
            <div key={i} className="confetti" style={{
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 0.5}s`,
              backgroundColor: ['#7b61ff', '#00d4ff', '#ff9aa2', '#ffd93d'][Math.floor(Math.random() * 4)]
            }} />
          ))}
        </div>
      )}
      {onDelete && (
        <button
          onClick={() => {
            if (window.confirm(`Delete "${goal.name}"?`)) {
              onDelete(goal.id);
            }
          }}
          style={{
            position:'absolute',
            top:8,
            right:8,
            background:'rgba(255,154,162,0.2)',
            border:'none',
            borderRadius:'6px',
            width:24,
            height:24,
            display:'flex',
            alignItems:'center',
            justifyContent:'center',
            cursor:'pointer',
            color:'#ff9aa2',
            fontSize:16,
            padding:0,
            zIndex:10
          }}
          title="Delete goal"
        >
          ×
        </button>
      )}
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
        <div style={{flex:1}}>
          <div style={{fontWeight:700,fontSize:17,color:'#e6eef8'}}>{goal.name}</div>
          <div style={{marginTop:4,fontSize:13,color:'#b8c5d1',fontWeight:500}}>
            ₦{goal.saved.toLocaleString()} / ₦{goal.target.toLocaleString()}
          </div>
          {status.message && (
            <div className='small muted' style={{
              marginTop:4,
              fontSize:11,
              color: status.isOnTrack ? '#00d4ff' : '#ff9aa2'
            }}>
              {status.message}
            </div>
          )}
          {goal.deadline && !status.message && (
            <div className='small muted' style={{marginTop:4,fontSize:11}}>
              Deadline: {new Date(goal.deadline).toLocaleDateString()}
            </div>
          )}
        </div>
        <div className='progress-ring animated' style={{
          background: `conic-gradient(
            #00d4ff 0%,
            #7b61ff ${animatedProgress}%,
            rgba(255,255,255,0.02) ${animatedProgress}%,
            rgba(255,255,255,0.02) 100%
          )`,
          transition: 'background 0.3s ease'
        }} title={`${animatedProgress}%`}>
          <div style={{textAlign:'center',fontSize:14,fontWeight:700}}>{Math.round(animatedProgress)}%</div>
        </div>
      </div>
      <div className='row' style={{marginTop:12}}>
                 <input 
                   className='input' 
                   placeholder={t('dashboard.addAmount')} 
                   value={val} 
                   onChange={e=>setVal(e.target.value)}
                   type="number"
                   min="0"
                   step="0.01"
                   aria-label="Amount to add to goal"
                 />
                 <button 
                   className='button-primary button-add' 
                   onClick={()=>{onAdd(goal.id, Number(val||0)); setVal('')}}
                   aria-label={`Add ${val || 'amount'} to ${goal.name}`}
                 >
                   {t('dashboard.add')}
                 </button>
      </div>
    </div>
  )
}

export default function Dashboard({user, signOut}){
  const { t } = useTranslation()
  const { toasts, showToast, removeToast } = useToast()
  
  // Initialize with empty arrays - will load user-specific data in useEffect
  const [goals,setGoals] = useState([])
  const [depositHistory, setDepositHistory] = useState([])
  
  // Load user-specific data when user is available
  useEffect(() => {
    if (user?.uid) {
      // Load goals
      try {
        const saved = localStorage.getItem(`aide_goals_${user.uid}`);
        if (saved) {
          const parsed = JSON.parse(saved);
          // Preserve old users' saved amounts, ensure new goals have saved: 0
          setGoals(parsed.map(goal => ({
            ...goal,
            saved: goal.saved !== undefined ? goal.saved : 0
          })));
        } else {
          setGoals([]);
        }
      } catch (e) {
        console.error('Failed to load goals:', e);
        setGoals([]);
      }
      
      // Load deposit history
      try {
        const saved = localStorage.getItem(`aide_deposit_history_${user.uid}`);
        if (saved) {
          setDepositHistory(JSON.parse(saved));
        } else {
          setDepositHistory([]);
        }
      } catch (e) {
        console.error('Failed to load deposit history:', e);
        setDepositHistory([]);
      }
    } else {
      // No user, clear data
      setGoals([]);
      setDepositHistory([]);
    }
  }, [user?.uid])
  const [monthlySavings, setMonthlySavings] = useState(0)
  const [streakData, setStreakData] = useState(() => checkStreakStatus())
  const [tab,setTab] = useState('overview')
  const [scamInput,setScamInput] = useState('Congratulations! You have won ₦1,000,000. Send your bank details to claim.')
  const [scamResult,setScamResult] = useState(null)
  const [expensesText,setExpensesText] = useState('Food:20000\nTransport:8000\nEntertainment:4000')
  const [budgetOutput,setBudgetOutput] = useState(null)
  const [showTour, setShowTour] = useState(false)
  const [showProfile, setShowProfile] = useState(false)
  const [showAddGoal, setShowAddGoal] = useState(false)
  const [showTransactionLog, setShowTransactionLog] = useState(false)
  const [hasCheckedInitialGoal, setHasCheckedInitialGoal] = useState(false)
  const [userPoints, setUserPoints] = useState(0)
  const [userBadges, setUserBadges] = useState([])
  const navigate = useNavigate()

  // Load user points and badges
  useEffect(() => {
    const loadPoints = async () => {
      if (user?.uid) {
        // Load from localStorage first (for immediate display)
        try {
          const savedPoints = localStorage.getItem(`aide_points_${user.uid}`);
          const savedBadges = localStorage.getItem(`aide_badges_${user.uid}`);
          if (savedPoints) {
            const points = parseInt(savedPoints, 10);
            console.log(`📊 Dashboard: Loaded ${points} points from localStorage`);
            setUserPoints(points);
          }
          if (savedBadges) {
            setUserBadges(JSON.parse(savedBadges));
          }
        } catch (e) {
          console.error('Error loading stats from localStorage:', e);
        }
        
        // Then load from Firestore (authoritative source)
        if (db) {
          try {
            const { doc, getDoc } = await import('firebase/firestore');
            const userDoc = await getDoc(doc(db, 'users', user.uid));
            if (userDoc.exists()) {
              const data = userDoc.data();
              const points = data.points || 0;
              const badges = data.badges || [];
              console.log(`📊 Dashboard: Loaded ${points} points from Firestore`);
              setUserPoints(points);
              setUserBadges(badges);
              // Update localStorage
              localStorage.setItem(`aide_points_${user.uid}`, points.toString());
              localStorage.setItem(`aide_badges_${user.uid}`, JSON.stringify(badges));
            } else {
              console.log('📊 Dashboard: User doc does not exist in Firestore');
            }
          } catch (error) {
            console.error('Error loading user stats from Firestore:', error);
          }
        }
      } else {
        setUserPoints(0);
        setUserBadges([]);
      }
    };
    
    loadPoints();
  }, [user?.uid]);
  
  // Listen for points updates from other components
  useEffect(() => {
    const handlePointsUpdate = (event) => {
      console.log('🎯 Dashboard received pointsUpdated event:', event.detail);
      if (event.detail?.points !== undefined) {
        const newPoints = event.detail.points;
        console.log(`🔄 Updating points to ${newPoints}`);
        setUserPoints(prev => {
          console.log(`   Previous: ${prev}, New: ${newPoints}`);
          return newPoints;
        });
        // Also update localStorage to keep it in sync
        if (user?.uid) {
          localStorage.setItem(`aide_points_${user.uid}`, newPoints.toString());
        }
      }
      if (event.detail?.badges) {
        console.log(`🔄 Updating badges:`, event.detail.badges);
        setUserBadges(event.detail.badges);
        if (user?.uid) {
          localStorage.setItem(`aide_badges_${user.uid}`, JSON.stringify(event.detail.badges));
        }
      }
    };
    
    // Use capture phase to ensure we catch the event
    window.addEventListener('pointsUpdated', handlePointsUpdate, true);
    console.log('✅ Dashboard: Added pointsUpdated event listener (capture phase)');
    
    // Also listen on the document for extra safety
    document.addEventListener('pointsUpdated', handlePointsUpdate, true);
    
    return () => {
      window.removeEventListener('pointsUpdated', handlePointsUpdate, true);
      document.removeEventListener('pointsUpdated', handlePointsUpdate, true);
      console.log('❌ Dashboard: Removed pointsUpdated event listener');
    };
  }, [user?.uid]); // Only depend on user.uid, use functional setState to access current value
  
  useEffect(() => {
    // Check if user has completed the tour
    const tourCompleted = localStorage.getItem('aide_tour_completed')
    if (!tourCompleted && user) {
      // Small delay to ensure page is rendered
      setTimeout(() => setShowTour(true), 500)
    }
    
    // Check streak status daily
    setStreakData(checkStreakStatus());
    
    // Calculate monthly savings
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const thisMonthDeposits = depositHistory.filter(d => {
      const depositDate = new Date(d.date);
      return depositDate >= startOfMonth;
    });
    const total = thisMonthDeposits.reduce((sum, d) => sum + d.amount, 0);
    setMonthlySavings(total);
  }, [user, depositHistory])
  
  // Separate useEffect for initial goal creation to avoid dependency issues
  useEffect(() => {
    // Create initial goal from signup data if user is new and has no goals (only once)
    if (user && goals.length === 0 && !hasCheckedInitialGoal) {
      setHasCheckedInitialGoal(true);
      const createInitialGoal = async () => {
        try {
          const { doc, getDoc } = await import('firebase/firestore');
          const { db } = await import('../firebase');
          if (db) {
            const userDoc = await getDoc(doc(db, 'users', user.uid));
            if (userDoc.exists()) {
              const userData = userDoc.data();
              if (userData.primaryGoal) {
                // Map primaryGoal to goal name and set default target
                const goalNameMap = {
                  'emergency': 'Emergency Fund',
                  'education': 'Education Fund',
                  'device': 'New Device Fund',
                  'travel': 'Travel Fund',
                  'business': 'Business Fund',
                  'other': 'My Savings Goal'
                };
                const goalName = goalNameMap[userData.primaryGoal] || userData.primaryGoal;
                
                // Set default target based on goal type
                const defaultTargets = {
                  'emergency': 50000,
                  'education': 200000,
                  'device': 100000,
                  'travel': 150000,
                  'business': 500000,
                  'other': 100000
                };
                const target = defaultTargets[userData.primaryGoal] || 100000;
                
                // Set deadline to 1 year from now
                const deadline = new Date();
                deadline.setFullYear(deadline.getFullYear() + 1);
                
                const initialGoal = {
                  id: Date.now(),
                  name: goalName,
                  target: target,
                  saved: 0, // Start at 0!
                  deadline: deadline.toISOString().split('T')[0]
                };
                
                setGoals([initialGoal]);
                showToast(t('dashboard.goalCreated') || 'Your first goal has been created!', 'success');
              }
            }
          }
        } catch (error) {
          console.error('Error creating initial goal:', error);
        }
      };
      createInitialGoal();
    }
  }, [user, goals.length, hasCheckedInitialGoal, showToast, t])
  
  // Save goals to localStorage whenever they change (user-specific)
  useEffect(() => {
    if (user?.uid && goals.length > 0) {
      try {
        localStorage.setItem(`aide_goals_${user.uid}`, JSON.stringify(goals));
      } catch (e) {
        console.error('Failed to save goals:', e);
      }
    }
  }, [goals, user?.uid])
  
  // Save deposit history (user-specific)
  useEffect(() => {
    if (user?.uid && depositHistory.length > 0) {
      try {
        localStorage.setItem(`aide_deposit_history_${user.uid}`, JSON.stringify(depositHistory));
      } catch (e) {
        console.error('Failed to save deposit history:', e);
      }
    }
  }, [depositHistory, user?.uid])

  const addToGoal = (id, amt)=>{
    if(!amt) {
      showToast(t('dashboard.enterAmount') || 'Please enter an amount', 'warning');
      return;
    }
    const goal = goals.find(g => g.id === id);
    setGoals(g=>g.map(x=> x.id===id? {...x, saved: x.saved+amt}:x))
    
    // Record deposit in history with timestamp
    const now = new Date();
    setDepositHistory(prev => [...prev, {
      goalId: id,
      amount: amt,
      date: now.toISOString(),
      timestamp: now.getTime() // Add timestamp for accurate sorting
    }]);
    
    // Update streak when user saves
    const updatedStreak = updateStreak(amt);
    if (updatedStreak) {
      setStreakData(updatedStreak);
    }
    
    showToast(
      `${t('dashboard.depositAdded') || 'Added'} ₦${amt.toLocaleString()} ${t('dashboard.toGoal') || 'to'} ${goal?.name || 'goal'}`,
      'success'
    );
  }
  
  const createGoal = (goalData) => {
    const newGoal = {
      ...goalData,
      id: Date.now() // Simple ID generation
    };
    setGoals([...goals, newGoal]);
    showToast(t('dashboard.goalCreated') || 'Goal created successfully!', 'success');
  }
  
  const deleteGoal = (id) => {
    const goal = goals.find(g => g.id === id);
    setGoals(goals.filter(g => g.id !== id));
    showToast(t('dashboard.goalDeleted') || `Goal "${goal?.name || ''}" deleted`, 'info');
  }

  const analyzeScam = ()=>{
    // Mocked rules to simulate Scan Shield AI
    const text = scamInput.toLowerCase()
    let classification='SAFE'
    if(text.includes('send')|| text.includes('bank') || text.includes('account') || text.includes('won') || text.includes('claim')) classification='SCAM'
    else if(text.includes('urgent')|| text.includes('verify')|| text.includes('link')) classification='SUSPICIOUS'
    setScamResult(classification)
  }

  const runBudgetAnalyze = ()=>{
    // parse expenses
    const lines = expensesText.split('\n').map(s=>s.trim()).filter(Boolean)
    let total=0
    let items=[]
    for(const l of lines){
      const [k,v]=l.split(':')
      const amt = Number(v.replace(/[^0-9]/g,''))||0
      items.push({cat:k,amt})
      total+=amt
    }
    const insights = []
    // simple leak detection
    const entertainment = items.find(i=>/entertain/i.test(i.cat))
    if(entertainment && entertainment.amt/total > 0.18) insights.push('High entertainment spend — consider cutting back.')
    if(total > 0) insights.push('You could increase savings by reducing small daily spends.')
    setBudgetOutput({total,items,insights})
  }

  // Listen for tab switch events
  useEffect(() => {
    const handleTabSwitch = (event) => {
      if (event.detail === 'challenges') {
        setTab('challenges');
      }
    };
    window.addEventListener('switchTab', handleTabSwitch);
    return () => window.removeEventListener('switchTab', handleTabSwitch);
  }, []);

  return (
    <div style={{minHeight:'100vh',background:'#0f1724',color:'#e6eef8',width:'100%'}}>
      <ToastContainer toasts={toasts} removeToast={removeToast} />
      {showTour && <OnboardingTour onComplete={() => setShowTour(false)} />}
      {showProfile && <UserProfile user={user} onClose={() => setShowProfile(false)} signOut={signOut} />}
      {showAddGoal && <AddGoalModal onClose={() => setShowAddGoal(false)} onCreate={createGoal} />}
      {showTransactionLog && <TransactionLog depositHistory={depositHistory} goals={goals} onClose={() => setShowTransactionLog(false)} />}
      
      {/* Fixed Header */}
      <div style={{
        position:'fixed',
        top:0,
        left:0,
        right:0,
        background:'linear-gradient(180deg, rgba(11,18,32,0.98), rgba(11,18,32,0.95))',
        backdropFilter:'blur(10px)',
        borderBottom:'1px solid rgba(255,255,255,0.05)',
        padding:'16px 32px',
        zIndex:1001,
        display:'flex',
        alignItems:'center',
        justifyContent:'space-between',
        gap:16
      }}>
        <div style={{display:'flex', alignItems:'center', gap:16}}>
          <img src="/logo.png" alt="aide logo" className="logo-header" />
          <div>
            <div style={{fontSize:28,fontWeight:800,lineHeight:1.2,color:'#e6eef8'}}>aide</div>
            <div className='small muted' style={{fontSize:13,marginTop:2}}>Your savings & safety assistant</div>
          </div>
        </div>
        <div style={{display:'flex', alignItems:'center', gap:12}}>
          <LanguageSwitcher />
          {user && (
            <div 
              className='user-avatar' 
              onClick={() => setShowProfile(true)}
              style={{cursor: 'pointer', transition: 'transform 0.2s ease'}}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
              title="View profile"
            >
              {user.photoURL ? (
                <img src={user.photoURL} alt="User avatar" />
              ) : (
                <div className='avatar-initial'>
                  {(() => {
                    const displayName = user.displayName || '';
                    const firstName = displayName.split(' ')[0] || displayName || user.email?.split('@')[0] || 'U';
                    return firstName.charAt(0).toUpperCase();
                  })()}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      
      <div className='container' style={{width:'100%',maxWidth:'1200px',margin:'0 auto',padding:'32px',display:'grid',gridTemplateColumns:'360px 1fr',gap:'32px',alignItems:'start',marginTop:'100px'}}>
                 <div className='card' style={{position: 'sticky', top: 140}}>
                   <div className='profile'>
                   <div style={{display:'flex',flexDirection:'column',gap:16}}>
                     <div>
                       <div style={{fontSize:24,fontWeight:800,marginBottom:8,lineHeight:1.3}}>
                         {user ? (() => {
                           const displayName = user.displayName || '';
                           const firstName = displayName.split(' ')[0] || displayName || user.email?.split('@')[0] || 'there';
                           const emoji = ['🌻', '✨', '🌟', '💫', '🎯'][Math.floor(Math.random() * 5)];
                           return `${t('dashboard.welcome')}, ${firstName} ${emoji}`;
                         })() : t('dashboard.welcome')}
                       </div>
                       <div className='small muted' style={{marginTop: 8,fontSize:15,lineHeight:1.5}}>
                         {monthlySavings > 0 ? (
                           <>You've saved ₦{monthlySavings.toLocaleString()} this month! Keep it up! 💪</>
                         ) : (
                           t('dashboard.subtitle')
                         )}
                       </div>
                       {/* Points Display */}
                       <div style={{
                         marginTop: 16,
                         padding: '12px 16px',
                         background: 'linear-gradient(135deg, rgba(123,97,255,0.15), rgba(0,212,255,0.15))',
                         border: '1px solid rgba(123,97,255,0.3)',
                         borderRadius: '12px',
                         display: 'flex',
                         justifyContent: 'space-between',
                         alignItems: 'center',
                         gap: 12
                       }}>
                         <div style={{display: 'flex', alignItems: 'center', gap: 8, flex: 1}}>
                           <span style={{fontSize: 20}}>⭐</span>
                           <div>
                             <div style={{fontSize: 11, color: '#9aa6b2', fontWeight: 600}}>Points</div>
                             <div style={{fontSize: 18, fontWeight: 800, color: '#00d4ff'}} key={userPoints}>{userPoints}</div>
                           </div>
                         </div>
                         {userBadges.length > 0 && (
                           <div style={{display: 'flex', alignItems: 'center', gap: 8}}>
                             <span style={{fontSize: 20}}>🏆</span>
                             <div>
                               <div style={{fontSize: 11, color: '#9aa6b2', fontWeight: 600}}>Badges</div>
                               <div style={{fontSize: 18, fontWeight: 800, color: '#7b61ff'}}>{userBadges.length}</div>
                             </div>
                           </div>
                         )}
                         <button
                           onClick={async () => {
                             if (user?.uid) {
                               // Reload from Firestore
                               if (db) {
                                 try {
                                   const { doc, getDoc } = await import('firebase/firestore');
                                   const userDoc = await getDoc(doc(db, 'users', user.uid));
                                   if (userDoc.exists()) {
                                     const data = userDoc.data();
                                     const points = data.points || 0;
                                     const badges = data.badges || [];
                                     setUserPoints(points);
                                     setUserBadges(badges);
                                     localStorage.setItem(`aide_points_${user.uid}`, points.toString());
                                     localStorage.setItem(`aide_badges_${user.uid}`, JSON.stringify(badges));
                                     showToast('Points refreshed!', 'success');
                                   }
                                 } catch (error) {
                                   console.error('Error refreshing points:', error);
                                   showToast('Error refreshing points', 'error');
                                 }
                               } else {
                                 // Fallback to localStorage
                                 const savedPoints = localStorage.getItem(`aide_points_${user.uid}`);
                                 const savedBadges = localStorage.getItem(`aide_badges_${user.uid}`);
                                 if (savedPoints) {
                                   setUserPoints(parseInt(savedPoints, 10));
                                 }
                                 if (savedBadges) {
                                   setUserBadges(JSON.parse(savedBadges));
                                 }
                                 showToast('Points refreshed!', 'success');
                               }
                             }
                           }}
                           style={{
                             background: 'rgba(123, 97, 255, 0.2)',
                             border: '1px solid rgba(123, 97, 255, 0.4)',
                             borderRadius: '8px',
                             padding: '6px 10px',
                             cursor: 'pointer',
                             color: '#a5b4fc',
                             fontSize: 12,
                             fontWeight: 600,
                             transition: 'all 0.2s ease',
                             display: 'flex',
                             alignItems: 'center',
                             gap: 4
                           }}
                           onMouseEnter={(e) => {
                             e.currentTarget.style.background = 'rgba(123, 97, 255, 0.3)';
                             e.currentTarget.style.borderColor = 'rgba(123, 97, 255, 0.6)';
                           }}
                           onMouseLeave={(e) => {
                             e.currentTarget.style.background = 'rgba(123, 97, 255, 0.2)';
                             e.currentTarget.style.borderColor = 'rgba(123, 97, 255, 0.4)';
                           }}
                           title="Refresh points"
                           aria-label="Refresh points"
                         >
                           🔄
                         </button>
                       </div>
                     </div>
                   </div>
                   </div>

        <div style={{marginTop:10}}>
                   <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:12}}>
                     <div data-tour="savings-goals" style={{display: 'inline-block'}}>
                       <div style={{fontWeight:800,fontSize:18,color:'#e6eef8',marginBottom:4}}>{t('dashboard.savingsGoals')}</div>
                       <div style={{fontSize:13,color:'#b8c5d1',fontWeight:500}}>{t('dashboard.trackGoals')}</div>
                     </div>
            <div style={{display:'flex',gap:8}}>
              <button className='button-primary' onClick={() => setShowAddGoal(true)}>
                + {t('dashboard.addGoal')}
              </button>
              {depositHistory.length > 0 && (
                <button className='input' onClick={() => setShowTransactionLog(true)} title={t('dashboard.viewTransactions') || 'View transaction log'}>
                  📋 {t('dashboard.transactions') || 'Transactions'}
                </button>
              )}
              <button className='input' onClick={()=>setTab('overview')}>{t('dashboard.overview')}</button>
            </div>
          </div>
          
          {/* Streak Display */}
          <div style={{
            background: 'linear-gradient(135deg, rgba(123,97,255,0.15), rgba(0,212,255,0.15))',
            border: '1px solid rgba(123,97,255,0.3)',
            borderRadius: '12px',
            padding: '16px',
            marginBottom: '16px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <div>
              <div className='small muted' style={{marginBottom:4}}>{t('dashboard.streak')}</div>
              <div style={{fontSize:24,fontWeight:800,display:'flex',alignItems:'baseline',gap:8}}>
                <span>🔥 {streakData.currentStreak || 0}</span>
                <span className='small muted' style={{fontSize:14}}>
                  {streakData.currentStreak === 1 ? t('dashboard.day') : t('dashboard.days')}
                </span>
              </div>
              {streakData.longestStreak > 0 && streakData.longestStreak !== streakData.currentStreak && (
                <div className='small muted' style={{marginTop:4}}>
                  {t('dashboard.longestStreak')}: {streakData.longestStreak} {t('dashboard.days')}
                </div>
              )}
            </div>
            <div style={{textAlign:'right'}}>
              {streakData.lastSaveDate === new Date().toDateString() ? (
                <div className='small muted' style={{color:'#00d4ff'}}>
                  ✓ {t('dashboard.saveToday')}
                </div>
              ) : streakData.isBroken ? (
                <div className='small muted'>
                  {t('dashboard.streakBroken')}
                </div>
              ) : (
                <div className='small muted'>
                  {t('dashboard.saveToday')}
                </div>
              )}
            </div>
          </div>
          
          <div style={{display:'grid',gap:12}}>
            {goals.length === 0 ? (
              <div style={{textAlign:'center',padding:40,color:'#9aa6b2'}}>
                <div style={{fontSize:18,marginBottom:8}}>📝</div>
                <div>No savings goals yet. Create your first goal!</div>
              </div>
            ) : (
              goals.map(g=> {
                const goalDeposits = depositHistory.filter(d => d.goalId === g.id);
                return <GoalCard key={g.id} goal={g} onAdd={addToGoal} t={t} onDelete={deleteGoal} depositHistory={goalDeposits} />;
              })
            )}
          </div>
        </div>

          <div style={{marginTop:14}} className='small-muted'>{t('dashboard.proTip')}</div>
      </div>

                 <div style={{display:'flex',flexDirection:'column',gap:'32px'}}>
                   <div className='card' style={{background: 'linear-gradient(180deg, rgba(123,97,255,0.08), rgba(0,212,255,0.04))', border: '1px solid rgba(123,97,255,0.2)'}}>
                 <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:16}}>
                   <div data-tour="quick-tools" style={{display: 'inline-block'}}>
                     <div style={{fontWeight:800,fontSize:20,color:'#e6eef8',marginBottom:4}}>{t('dashboard.quickTools')}</div>
                     <div style={{fontSize:13,color:'#b8c5d1',fontWeight:500}}>{t('dashboard.quickActions') || 'Quick actions for your finances'}</div>
                   </div>
                   <div className='tab' style={{display:'flex',gap:8}}>
                     <button onClick={()=>setTab('analyze')} className={tab==='analyze'?'active':''} style={{display:'flex',alignItems:'center',gap:6,padding:'8px 16px',borderRadius:'10px',fontSize:13,fontWeight:600}}>
                       <BudgetIcon />
                       <span>{t('dashboard.budget')}</span>
                     </button>
                     <button onClick={()=>setTab('scam')} className={tab==='scam'?'active':''} style={{display:'flex',alignItems:'center',gap:6,padding:'8px 16px',borderRadius:'10px',fontSize:13,fontWeight:600}}>
                       <ShieldIcon />
                       <span>{t('dashboard.scamShield')}</span>
                     </button>
                     <button onClick={()=>setTab('challenges')} className={tab==='challenges'?'active':''} style={{display:'flex',alignItems:'center',gap:6,padding:'8px 16px',borderRadius:'10px',fontSize:13,fontWeight:600}}>
                       <TrophyIcon />
                       <span>{t('dashboard.challenges')}</span>
                     </button>
          </div>
        </div>

        <div style={{marginTop:12}}>
          {tab==='analyze' && (
            <>
              <div style={{fontWeight:700}}>{t('dashboard.budgetAnalyzer')}</div>
              <div className='small-muted'>{t('dashboard.pasteExpenses')}</div>
              <textarea rows={6} className='input' value={expensesText} onChange={e=>setExpensesText(e.target.value)} />
              <div style={{display:'flex',gap:10,marginTop:8}}>
                <button className='button-primary' onClick={runBudgetAnalyze}>{t('dashboard.analyze')}</button>
                <button className='input' onClick={()=>setExpensesText('')}>{t('dashboard.clear')}</button>
              </div>
              {budgetOutput && (
                <div style={{marginTop:12}}>
                  <div style={{fontWeight:700}}>{t('dashboard.summary')} — {t('dashboard.total')}: ₦{budgetOutput.total.toLocaleString()}</div>
                  <ul>
                    {budgetOutput.items.map((it,idx)=> <li key={idx}>{it.cat}: ₦{it.amt.toLocaleString()}</li>)}
                  </ul>
                  <div style={{marginTop:8}}><strong>{t('dashboard.insights')}</strong>
                    <ul>
                      {budgetOutput.insights.map((s,i)=> <li key={i}>{s}</li>)}
                    </ul>
                  </div>
                </div>
              )}
            </>
          )}

          {tab==='scam' && (
            <>
              <div style={{fontWeight:700}}>{t('dashboard.scamShieldTitle')}</div>
              <div className='small-muted'>{t('dashboard.pasteMessage')}</div>
              <textarea rows={4} className='input' value={scamInput} onChange={e=>setScamInput(e.target.value)} />
              <div style={{display:'flex',gap:10,marginTop:8}}>
                <button className='button-primary' onClick={analyzeScam}>{t('dashboard.scanMessage')}</button>
                <button className='input' onClick={()=>setScamInput('')}>{t('dashboard.clear')}</button>
              </div>
              {scamResult && (
                <div style={{marginTop:10}} className={'scam-result ' + (scamResult==='SCAM'?'scam':scamResult==='SUSPICIOUS'?'suspicious':'safe')}>
                  {scamResult==='SCAM' && <>⚠️ Classification: SCAM — Do not respond or share info.</>}
                  {scamResult==='SUSPICIOUS' && <>⚠️ Classification: SUSPICIOUS — Be careful, verify the sender.</>}
                  {scamResult==='SAFE' && <>✅ Classification: SAFE — No obvious scam indicators.</>}
                </div>
              )}
            </>
          )}

          {tab==='challenges' && (
            <>
              <div style={{padding: 20, background: 'rgba(123,97,255,0.3)', border: '2px solid #7b61ff', borderRadius: '12px', marginBottom: 20, color: '#fff'}}>
                <div style={{fontSize: 16, fontWeight: 700}}>✓ Challenges Tab Active</div>
                <div style={{fontSize: 12, marginTop: 4}}>Tab value: "{tab}" | Component should render below</div>
              </div>
              <DailyChallenge 
                user={user} 
                depositHistory={depositHistory}
                onDeposit={(amount, goalId) => {
                  // Auto-add deposit to first goal if no goalId specified
                  if (goals.length > 0 && !goalId) {
                    addToGoal(goals[0].id, amount);
                  } else if (goalId) {
                    addToGoal(goalId, amount);
                  }
                }}
              />
            </>
          )}
        </div>

      </div>

          <div className='card' style={{background: 'linear-gradient(180deg, rgba(0,212,255,0.08), rgba(123,97,255,0.04))', border: '1px solid rgba(0,212,255,0.2)'}}>
                 <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:16}}>
                   <div data-tour="ai-agents" style={{display: 'inline-block'}}>
                     <div style={{fontWeight:800,fontSize:20,color:'#e6eef8',marginBottom:4}}>{t('dashboard.aiAgents')}</div>
                     <div style={{fontSize:13,color:'#b8c5d1',fontWeight:500}}>{t('dashboard.launchAssistants')}</div>
                   </div>
        </div>
            <div className='ai-agent-grid' style={{display:'grid',gridTemplateColumns:'repeat(auto-fit, minmax(280px, 1fr))',gap:16}}>
              <div className='ai-agent-card' style={{background: 'rgba(123,97,255,0.1)', border: '1px solid rgba(123,97,255,0.2)', borderRadius: '16px', padding: '20px', transition: 'all 0.3s ease'}}>
                <div style={{fontWeight:700,fontSize:18,color:'#e6eef8',marginBottom:6}}>{t('dashboard.budgetAnalyzerAI')}</div>
                <div style={{fontSize:13,color:'#b8c5d1',fontWeight:500,marginBottom:16}}>{t('dashboard.deepDive')}</div>
                <div style={{display:'flex',gap:10}}>
                  <button className='button-primary' onClick={()=>navigate('/app/budget-ai')} style={{flex:1}}>{t('dashboard.open')}</button>
                  <button className='input' onClick={()=>setTab('analyze')}>{t('dashboard.quickBudget')}</button>
                </div>
              </div>
              <div className='ai-agent-card' style={{background: 'rgba(0,212,255,0.1)', border: '1px solid rgba(0,212,255,0.2)', borderRadius: '16px', padding: '20px', transition: 'all 0.3s ease'}}>
                <div style={{fontWeight:700,fontSize:18,color:'#e6eef8',marginBottom:6}}>{t('dashboard.finCoachHub')}</div>
                <div style={{fontSize:13,color:'#b8c5d1',fontWeight:500,marginBottom:16}}>{t('dashboard.chatResearch')}</div>
                <div style={{display:'flex',gap:10}}>
                  <button className='button-primary' onClick={()=>navigate('/app/fincoach')} style={{flex:1}}>{t('dashboard.open')}</button>
                  <button className='input' onClick={()=>setTab('challenges')}>{t('dashboard.stayMotivated')}</button>
            </div>
          </div>
            </div>
        </div>

          <div className='card' style={{background: 'linear-gradient(180deg, rgba(255,154,162,0.08), rgba(255,217,61,0.04))', border: '1px solid rgba(255,154,162,0.2)'}}>
            <LessonGrid user={user} />
          </div>
        </div>
      </div>
    </div>
  )
}
