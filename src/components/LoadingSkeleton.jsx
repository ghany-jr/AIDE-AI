import React from 'react';

export const ChallengeSkeleton = () => (
  <div 
    className="challenge-card" 
    style={{
      background: 'linear-gradient(180deg, rgba(255, 255, 255, 0.04), rgba(255, 255, 255, 0.02))',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      borderRadius: '16px',
      padding: '20px',
      minHeight: '200px',
      display: 'flex',
      flexDirection: 'column',
      gap: '12px',
      position: 'relative',
      overflow: 'hidden'
    }}
    aria-label="Loading challenge"
  >
    <div style={{
      position: 'absolute',
      top: 0,
      left: '-100%',
      width: '100%',
      height: '100%',
      background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent)',
      animation: 'shimmer 1.5s infinite'
    }} />
    <div style={{ height: '40px', width: '40px', background: 'rgba(255,255,255,0.1)', borderRadius: '8px' }} />
    <div style={{ height: '20px', width: '60%', background: 'rgba(255,255,255,0.1)', borderRadius: '4px' }} />
    <div style={{ height: '14px', width: '80%', background: 'rgba(255,255,255,0.08)', borderRadius: '4px' }} />
    <div style={{ height: '14px', width: '50%', background: 'rgba(255,255,255,0.08)', borderRadius: '4px' }} />
  </div>
);

export const LessonSkeleton = () => (
  <div 
    className="lesson-card"
    style={{
      position: 'relative',
      overflow: 'hidden',
      background: 'linear-gradient(180deg, rgba(255,255,255,0.02), rgba(255,255,255,0.01))',
      border: '1px solid rgba(255,255,255,0.04)',
      borderRadius: '16px',
      padding: '20px',
      minHeight: '280px'
    }}
    aria-label="Loading lesson"
  >
    <div style={{
      position: 'absolute',
      top: 0,
      left: '-100%',
      width: '100%',
      height: '100%',
      background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent)',
      animation: 'shimmer 1.5s infinite'
    }} />
    <div style={{ height: '24px', width: '80px', background: 'rgba(255,255,255,0.1)', borderRadius: '12px', marginBottom: '12px' }} />
    <div style={{ height: '48px', width: '48px', background: 'rgba(255,255,255,0.1)', borderRadius: '50%', marginBottom: '16px' }} />
    <div style={{ height: '20px', width: '70%', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', marginBottom: '8px' }} />
    <div style={{ height: '14px', width: '90%', background: 'rgba(255,255,255,0.08)', borderRadius: '4px', marginBottom: '12px' }} />
    <div style={{ height: '14px', width: '60%', background: 'rgba(255,255,255,0.08)', borderRadius: '4px' }} />
  </div>
);

export const GoalSkeleton = () => (
  <div 
    className="goal-card"
    style={{
      background: 'linear-gradient(180deg, rgba(255,255,255,0.02), rgba(255,255,255,0.01))',
      border: '1px solid rgba(255,255,255,0.04)',
      borderRadius: '16px',
      padding: '20px',
      position: 'relative',
      overflow: 'hidden'
    }}
    aria-label="Loading goal"
  >
    <div style={{
      position: 'absolute',
      top: 0,
      left: '-100%',
      width: '100%',
      height: '100%',
      background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent)',
      animation: 'shimmer 1.5s infinite'
    }} />
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
      <div style={{ flex: 1 }}>
        <div style={{ height: '20px', width: '60%', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', marginBottom: '8px' }} />
        <div style={{ height: '14px', width: '40%', background: 'rgba(255,255,255,0.08)', borderRadius: '4px' }} />
      </div>
      <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'rgba(255,255,255,0.1)' }} />
    </div>
    <div style={{ height: '40px', width: '100%', background: 'rgba(255,255,255,0.08)', borderRadius: '8px' }} />
  </div>
);

// Add shimmer animation to CSS
if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.textContent = `
    @keyframes shimmer {
      0% { left: -100%; }
      100% { left: 100%; }
    }
  `;
  document.head.appendChild(style);
}

