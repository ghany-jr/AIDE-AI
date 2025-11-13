import React, { useState, useEffect } from 'react';
import { useTranslation } from '../i18n/useTranslation';
import { db } from '../firebase';
import { collection, doc, getDoc, getDocs, query, where } from 'firebase/firestore';
import { LESSON_TOPICS } from '../data/lessonTopics';
import LessonCard from './LessonCard';
import LessonSheet from './LessonSheet';
import './LessonGrid.css';

export default function LessonGrid({ user }) {
  const { t } = useTranslation();
  const [lessons, setLessons] = useState(LESSON_TOPICS);
  const [progress, setProgress] = useState({});
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.uid) {
      loadProgress();
    } else {
      setLoading(false);
    }
  }, [user?.uid]);

  const loadProgress = async () => {
    if (!user?.uid || !db) {
      setLoading(false);
      return;
    }

    try {
      const progressRef = collection(db, 'users', user.uid, 'lessonProgress');
      const snapshot = await getDocs(progressRef);
      
      const progressMap = {};
      snapshot.forEach(doc => {
        progressMap[doc.id] = doc.data();
      });
      
      setProgress(progressMap);
    } catch (error) {
      console.error('Error loading lesson progress:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLessonClick = (lesson) => {
    setSelectedLesson(lesson);
  };

  const handleProgressUpdate = (lessonId, status) => {
    setProgress(prev => ({
      ...prev,
      [lessonId]: {
        ...prev[lessonId],
        status,
        lastViewedAt: new Date().toISOString()
      }
    }));
  };

  const handleLessonComplete = async (lessonId, points) => {
    console.log(`Lesson ${lessonId} completed, awarding ${points} points`);
    
    setProgress(prev => ({
      ...prev,
      [lessonId]: {
        ...prev[lessonId],
        status: 'done',
        completedAt: new Date().toISOString(),
        points
      }
    }));
    
    // Reload progress to get latest from Firestore
    await loadProgress();
    
    // Reload user points from Firestore and dispatch update event
    if (user?.uid && db) {
      try {
        const { doc, getDoc } = await import('firebase/firestore');
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists()) {
          const data = userDoc.data();
          const currentPoints = data.points || 0;
          const badges = data.badges || [];
          
          console.log(`LessonGrid: Dispatching pointsUpdated with ${currentPoints} points`);
          
          // Dispatch event to update points globally
          setTimeout(() => {
            window.dispatchEvent(new CustomEvent('pointsUpdated', {
              detail: { points: currentPoints, badges: badges }
            }));
          }, 200);
        }
      } catch (error) {
        console.error('Error loading points after lesson completion:', error);
      }
    } else {
      // Fallback to localStorage
      try {
        const savedPoints = localStorage.getItem(`aide_points_${user.uid}`);
        const savedBadges = localStorage.getItem(`aide_badges_${user.uid}`);
        if (savedPoints) {
          const points = parseInt(savedPoints, 10);
          const badges = savedBadges ? JSON.parse(savedBadges) : [];
          console.log(`LessonGrid: Dispatching from localStorage with ${points} points`);
          setTimeout(() => {
            window.dispatchEvent(new CustomEvent('pointsUpdated', {
              detail: { points: points, badges: badges }
            }));
          }, 200);
        }
      } catch (error) {
        console.error('Error dispatching from localStorage:', error);
      }
    }
  };

  // Group lessons by category
  const lessonsByCategory = lessons.reduce((acc, lesson) => {
    if (!acc[lesson.category]) {
      acc[lesson.category] = [];
    }
    acc[lesson.category].push(lesson);
    return acc;
  }, {});

  if (loading) {
    return (
      <div style={{textAlign: 'center', padding: 40, color: '#9aa6b2'}}>
        <div>Loading lessons...</div>
      </div>
    );
  }

  return (
    <div className="lesson-grid-container">
      <div style={{marginBottom: 20}}>
        <div style={{fontSize: 18, fontWeight: 800, color: '#e6eef8', marginBottom: 4}}>
          {t('lessons.title') || 'Learn & Grow'}
        </div>
        <div style={{fontSize: 13, color: '#b8c5d1', fontWeight: 500}}>
          {t('lessons.subtitle') || 'Bite-sized lessons to build better money habits'}
        </div>
      </div>

      {Object.entries(lessonsByCategory).map(([category, categoryLessons]) => (
        <div key={category} className="lesson-category-section">
          <div className="lesson-category-header">
            <h3 className="lesson-category-title">{category}</h3>
            <div className="lesson-category-count">
              {categoryLessons.filter(l => progress[l.id]?.status === 'done').length} / {categoryLessons.length} completed
            </div>
          </div>
          
          <div className="lesson-grid">
            {categoryLessons.map(lesson => (
              <LessonCard
                key={lesson.id}
                lesson={lesson}
                progress={progress[lesson.id]}
                onClick={() => handleLessonClick(lesson)}
              />
            ))}
          </div>
        </div>
      ))}

      {selectedLesson && (
        <LessonSheet
          lesson={selectedLesson}
          progress={progress[selectedLesson.id]}
          user={user}
          onClose={() => setSelectedLesson(null)}
          onProgressUpdate={handleProgressUpdate}
          onComplete={handleLessonComplete}
        />
      )}
    </div>
  );
}

