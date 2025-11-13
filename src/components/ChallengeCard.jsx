import React, { useState, useEffect } from 'react';
import './ChallengeCard.css';

export default function ChallengeCard({ challenge, onClick }) {
  const [animatedProgress, setAnimatedProgress] = useState(0);
  
  if (!challenge) {
    console.error('ChallengeCard: challenge prop is missing!');
    return <div style={{padding: 20, background: 'red', color: 'white'}}>ERROR: No challenge data</div>;
  }
  
  const getProgressPercentage = () => {
    if (challenge.type === 'savings') {
      return Math.min(100, Math.round(((challenge.progress || 0) / (challenge.target || 100)) * 100));
    }
    return challenge.completed ? 100 : 0;
  };
  
  const progress = getProgressPercentage();
  
  // Animate progress ring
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
    <div 
      className={`challenge-card ${challenge.completed ? 'completed' : ''} ${challenge.status === 'active' ? 'active' : ''}`}
      onClick={onClick}
    >
      <div className="challenge-card-header">
        <div className="challenge-icon-large">{challenge.icon}</div>
        {challenge.completed && (
          <div className="challenge-completed-badge">✓</div>
        )}
      </div>
      
      <div className="challenge-card-body">
        <div className="challenge-name">{challenge.name}</div>
        <div className="challenge-description">{challenge.description}</div>
        
        {challenge.type === 'savings' && (
          <div className="challenge-progress-text">
            ₦{(challenge.progress || 0).toLocaleString()} / ₦{challenge.target.toLocaleString()}
          </div>
        )}
        
        <div className="challenge-reward-badge">
          <span className="reward-icon">⭐</span>
          <span>+{challenge.reward.points} points</span>
        </div>
      </div>
      
      <div className="challenge-progress-ring-container">
        <div 
          className="challenge-progress-ring"
          style={{
            background: `conic-gradient(
              #00d4ff 0%,
              #7b61ff ${animatedProgress}%,
              rgba(255,255,255,0.1) ${animatedProgress}%,
              rgba(255,255,255,0.1) 100%
            )`
          }}
        >
          <div className="challenge-progress-inner">
            <div className="challenge-progress-percentage">{Math.round(animatedProgress)}%</div>
          </div>
        </div>
      </div>
    </div>
  );
}

