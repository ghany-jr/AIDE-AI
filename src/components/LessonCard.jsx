import React from 'react';
import './LessonCard.css';

export default function LessonCard({ lesson, progress, onClick }) {
  const getStatusBadge = () => {
    if (progress?.status === 'done') {
      return <div className="lesson-status-badge completed">✓ Done</div>;
    } else if (progress?.status === 'in_progress') {
      return <div className="lesson-status-badge in-progress">In Progress</div>;
    }
    return null;
  };

  return (
    <div 
      className={`lesson-card ${progress?.status === 'done' ? 'completed' : ''} ${progress?.status === 'in_progress' ? 'in-progress' : ''}`}
      onClick={onClick}
      style={{ position: 'relative', overflow: 'hidden' }}
    >
      {lesson.image && (
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '140px',
          backgroundImage: `url(${lesson.image})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          opacity: 0.25,
          zIndex: 0
        }} />
      )}
      
      <div style={{ position: 'relative', zIndex: 1 }}>
        <div className="lesson-card-header">
          <div className="lesson-category-chip">{lesson.category}</div>
          {getStatusBadge()}
        </div>
        
        <div className="lesson-icon">{lesson.icon}</div>
        
        <div className="lesson-card-body">
          <h3 className="lesson-title">{lesson.title}</h3>
          <p className="lesson-summary">{lesson.summary}</p>
          
          <div className="lesson-meta">
            <span className="lesson-time">⏱ {lesson.estMins} min</span>
            <span className="lesson-separator">•</span>
            <span className="lesson-points">⭐ +{lesson.points} points</span>
          </div>
        </div>
        
        <div className="lesson-cta">
          <span className="lesson-cta-text">
            {progress?.status === 'in_progress' ? 'Continue' : progress?.status === 'done' ? 'Review' : 'Learn'}
          </span>
          <span className="lesson-cta-arrow">→</span>
        </div>
      </div>
    </div>
  );
}

