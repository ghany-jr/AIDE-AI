import React, { useState, useEffect } from 'react';
import { useTranslation } from '../i18n/useTranslation';
import { useNavigate } from 'react-router-dom';
import { db } from '../firebase';
import { doc, getDoc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import './LessonSheet.css';

export default function LessonSheet({ lesson, progress, user, onClose, onProgressUpdate, onComplete }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState('content'); // 'content', 'quiz', 'complete'
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizScore, setQuizScore] = useState(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [animatedProgress, setAnimatedProgress] = useState(0);
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizResults, setQuizResults] = useState({}); // Track correct/incorrect for each question

  useEffect(() => {
    if (progress?.status === 'done') {
      setAnimatedProgress(100);
    } else if (progress?.status === 'in_progress') {
      setAnimatedProgress(50);
    } else {
      setAnimatedProgress(0);
    }
  }, [progress]);

  const handleStartLesson = async () => {
    if (!user?.uid) return;
    
    try {
      if (db) {
        const progressRef = doc(db, 'users', user.uid, 'lessonProgress', lesson.id);
        await setDoc(progressRef, {
          status: 'in_progress',
          lastViewedAt: serverTimestamp(),
          startedAt: serverTimestamp()
        }, { merge: true });
      }
      
      if (onProgressUpdate) {
        onProgressUpdate(lesson.id, 'in_progress');
      }
    } catch (error) {
      console.error('Error starting lesson:', error);
    }
  };

  const handleStartQuiz = () => {
    setCurrentStep('quiz');
    setQuizAnswers({});
    setQuizScore(null);
    setQuizSubmitted(false);
    setQuizResults({});
  };

  const handleQuizAnswer = (questionIndex, answerIndex) => {
    if (quizSubmitted) return; // Don't allow changes after submission
    setQuizAnswers(prev => ({
      ...prev,
      [questionIndex]: answerIndex
    }));
  };

  const handleSubmitQuiz = async () => {
    if (!lesson.quiz || lesson.quiz.length === 0) {
      handleComplete();
      return;
    }

    // Mark quiz as submitted
    setQuizSubmitted(true);

    // Calculate results for each question
    const results = {};
    let correct = 0;
    lesson.quiz.forEach((q, idx) => {
      const isCorrect = quizAnswers[idx] === q.correct;
      results[idx] = {
        isCorrect,
        correctAnswer: q.correct,
        userAnswer: quizAnswers[idx]
      };
      if (isCorrect) {
        correct++;
      }
    });

    setQuizResults(results);
    const score = Math.round((correct / lesson.quiz.length) * 100);
    setQuizScore(score);
    
    // If passed (70% or higher), mark as complete after showing results
    if (score >= 70) {
      setTimeout(async () => {
        await handleComplete();
      }, 2000);
    }
  };

  const handleComplete = async () => {
    if (!user?.uid) {
      console.log('No user UID, cannot complete lesson');
      return;
    }

    // Check if lesson was already completed to avoid double-awarding points
    const wasAlreadyCompleted = progress?.status === 'done';
    if (wasAlreadyCompleted) {
      console.log('Lesson already completed, not awarding points again');
      setShowConfetti(true);
      setCurrentStep('complete');
      return;
    }

    try {
      let newPoints = 0;
      let newBadges = [];
      
      if (db) {
        const progressRef = doc(db, 'users', user.uid, 'lessonProgress', lesson.id);
        await updateDoc(progressRef, {
          status: 'done',
          completedAt: serverTimestamp(),
          points: lesson.points
        });

        // Update user points
        const userRef = doc(db, 'users', user.uid);
        const userDoc = await getDoc(userRef);
        
        if (userDoc.exists()) {
          const currentPoints = userDoc.data().points || 0;
          newPoints = currentPoints + lesson.points;
          newBadges = [...new Set([...(userDoc.data().badges || []), lesson.badge])];
          
          console.log(`Updating points: ${currentPoints} + ${lesson.points} = ${newPoints}`);
          
          await updateDoc(userRef, {
            points: newPoints,
            badges: newBadges
          });
        } else {
          // If user doc doesn't exist, create it with points
          newPoints = lesson.points;
          newBadges = [lesson.badge];
          console.log(`Creating user doc with points: ${newPoints}`);
          await setDoc(userRef, {
            points: newPoints,
            badges: newBadges
          });
        }
      } else {
        // If no db, use localStorage only
        const savedPoints = localStorage.getItem(`aide_points_${user.uid}`);
        const savedBadges = localStorage.getItem(`aide_badges_${user.uid}`);
        
        if (savedPoints) {
          newPoints = parseInt(savedPoints, 10) + lesson.points;
        } else {
          newPoints = lesson.points;
        }
        
        if (savedBadges) {
          newBadges = [...new Set([...JSON.parse(savedBadges), lesson.badge])];
        } else {
          newBadges = [lesson.badge];
        }
        
        console.log(`Updating localStorage points: ${newPoints}`);
      }
      
      // Update localStorage immediately
      localStorage.setItem(`aide_points_${user.uid}`, newPoints.toString());
      localStorage.setItem(`aide_badges_${user.uid}`, JSON.stringify(newBadges));
      
      console.log(`✅ Points updated! New total: ${newPoints} (added ${lesson.points})`);
      console.log(`✅ Badges updated:`, newBadges);
      
      // Dispatch event multiple times to ensure it's caught
      const dispatchUpdate = (target = window) => {
        const event = new CustomEvent('pointsUpdated', {
          detail: { points: newPoints, badges: newBadges },
          bubbles: true,
          cancelable: true
        });
        target.dispatchEvent(event);
        console.log(`📢 PointsUpdated event dispatched on ${target === window ? 'window' : 'document'} with:`, { points: newPoints, badges: newBadges });
      };
      
      // Dispatch immediately on both window and document
      dispatchUpdate(window);
      dispatchUpdate(document);
      
      // Dispatch again after short delays to ensure listener catches it
      setTimeout(() => {
        dispatchUpdate(window);
        dispatchUpdate(document);
      }, 50);
      setTimeout(() => {
        dispatchUpdate(window);
        dispatchUpdate(document);
      }, 200);
      setTimeout(() => {
        dispatchUpdate(window);
        dispatchUpdate(document);
      }, 500);

      setShowConfetti(true);
      setCurrentStep('complete');
      
      if (onComplete) {
        onComplete(lesson.id, lesson.points);
      }
      
      setTimeout(() => {
        setShowConfetti(false);
      }, 3000);
    } catch (error) {
      console.error('Error completing lesson:', error);
    }
  };

  const handleCoachHandoff = () => {
    // Create structured prompt for Coach
    const prompt = {
      intent: 'lesson_coach',
      topicId: lesson.id,
      topicTitle: lesson.title,
      category: lesson.category,
      bullets: lesson.bullets,
      userContext: user ? `User: ${user.displayName || user.email}` : '',
      instructions: `Help the user learn about ${lesson.title}. Explain the key points simply, give 1 actionable step, and offer encouragement.`
    };

    // Store prompt in localStorage for Coach to pick up
    localStorage.setItem('coach_lesson_prompt', JSON.stringify(prompt));
    
    // Navigate to FinCoach with lesson context
    navigate('/app/fincoach?lesson=' + lesson.id);
    onClose();
  };

  const allQuizAnswered = lesson.quiz && lesson.quiz.every((_, idx) => quizAnswers[idx] !== undefined);

  return (
    <div className="lesson-sheet-overlay" onClick={(e) => {
      if (e.target === e.currentTarget) {
        onClose();
      }
    }}>
      <div className="lesson-sheet" onClick={(e) => e.stopPropagation()}>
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

        <div className="lesson-sheet-header">
          <div className="lesson-sheet-header-content">
            <div className="lesson-sheet-category">{lesson.category}</div>
            <h2>{lesson.title}</h2>
            <p>{lesson.summary}</p>
          </div>
          <button className="lesson-sheet-close" onClick={onClose}>×</button>
        </div>

        <div className="lesson-sheet-body">
          {currentStep === 'content' && (
            <>
              <div className="lesson-content-section">
                <div className="lesson-bullets">
                  {lesson.bullets.map((bullet, idx) => (
                    <div key={idx} className="lesson-bullet-item">
                      <span className="lesson-bullet-icon">•</span>
                      <span>{bullet}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lesson-actions">
                <button 
                  className="button-primary" 
                  onClick={() => {
                    handleStartLesson();
                    if (lesson.quiz && lesson.quiz.length > 0) {
                      handleStartQuiz();
                    } else {
                      handleComplete();
                    }
                  }}
                  style={{width: '100%', marginBottom: 12}}
                >
                  {lesson.quiz && lesson.quiz.length > 0 ? 'Take Quiz' : 'Mark as Done'}
                </button>
                <button 
                  className="button-secondary" 
                  onClick={handleCoachHandoff}
                  style={{width: '100%'}}
                >
                  💬 Continue with Coach
                </button>
              </div>
            </>
          )}

          {currentStep === 'quiz' && (
            <div className="lesson-quiz-section">
              <h3 style={{fontSize: 18, fontWeight: 700, marginBottom: 16, color: '#e6eef8'}}>
                Quick Check ({lesson.quiz.length} questions)
              </h3>
              
              {lesson.quiz.map((question, qIdx) => {
                const result = quizResults[qIdx];
                const isCorrect = result?.isCorrect;
                const isWrong = result && !isCorrect;
                const isCorrectAnswer = oIdx => oIdx === question.correct;
                const isUserAnswer = oIdx => quizAnswers[qIdx] === oIdx;
                
                return (
                  <div key={qIdx} className="lesson-quiz-question">
                    <div className="lesson-quiz-question-text">
                      {qIdx + 1}. {question.question}
                      {quizSubmitted && (
                        <span style={{
                          marginLeft: 12,
                          fontSize: 14,
                          fontWeight: 600,
                          color: isCorrect ? '#00d4ff' : '#ff9aa2'
                        }}>
                          {isCorrect ? '✓ Correct' : '✗ Incorrect'}
                        </span>
                      )}
                    </div>
                    <div className="lesson-quiz-options">
                      {question.options.map((option, oIdx) => {
                        let optionClass = 'lesson-quiz-option';
                        if (quizSubmitted) {
                          if (isCorrectAnswer(oIdx)) {
                            optionClass += ' correct';
                          } else if (isUserAnswer(oIdx) && isWrong) {
                            optionClass += ' incorrect';
                          }
                        } else if (isUserAnswer(oIdx)) {
                          optionClass += ' selected';
                        }
                        
                        return (
                          <button
                            key={oIdx}
                            className={optionClass}
                            onClick={() => handleQuizAnswer(qIdx, oIdx)}
                            disabled={quizSubmitted}
                            style={{
                              cursor: quizSubmitted ? 'default' : 'pointer',
                              opacity: quizSubmitted && !isCorrectAnswer(oIdx) && !isUserAnswer(oIdx) ? 0.5 : 1
                            }}
                          >
                            {String.fromCharCode(65 + oIdx)}) {option}
                            {quizSubmitted && isCorrectAnswer(oIdx) && (
                              <span style={{marginLeft: 8, fontSize: 16}}>✓</span>
                            )}
                            {quizSubmitted && isUserAnswer(oIdx) && isWrong && (
                              <span style={{marginLeft: 8, fontSize: 16}}>✗</span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}

              <div className="lesson-quiz-actions">
                {!quizSubmitted ? (
                  <button 
                    className="button-primary" 
                    onClick={handleSubmitQuiz}
                    disabled={!allQuizAnswered}
                    style={{width: '100%'}}
                  >
                    Submit Quiz
                  </button>
                ) : (
                  <>
                    {quizScore !== null && (
                      <div style={{
                        marginBottom: 16,
                        padding: 16,
                        background: quizScore >= 70 
                          ? 'rgba(0, 212, 255, 0.15)' 
                          : 'rgba(239, 68, 68, 0.15)',
                        border: `1px solid ${quizScore >= 70 ? '#00d4ff' : '#ff9aa2'}`,
                        borderRadius: 12,
                        textAlign: 'center'
                      }}>
                        <div style={{
                          fontSize: 24,
                          fontWeight: 700,
                          color: quizScore >= 70 ? '#00d4ff' : '#ff9aa2',
                          marginBottom: 4
                        }}>
                          Score: {quizScore}%
                        </div>
                        <div style={{
                          fontSize: 14,
                          color: '#b8c5d1'
                        }}>
                          {quizScore >= 70 
                            ? '🎉 Great job! You passed!' 
                            : `Need 70% to pass. You got ${Object.values(quizResults).filter(r => r.isCorrect).length} out of ${lesson.quiz.length} correct.`}
                        </div>
                      </div>
                    )}
                    {quizScore !== null && quizScore < 70 && (
                      <button 
                        className="button-primary" 
                        onClick={handleStartQuiz}
                        style={{width: '100%', marginBottom: 12}}
                      >
                        Try Again
                      </button>
                    )}
                    {quizScore !== null && quizScore >= 70 && (
                      <div style={{
                        padding: 12,
                        background: 'rgba(0, 212, 255, 0.1)',
                        borderRadius: 8,
                        color: '#00d4ff',
                        textAlign: 'center',
                        fontSize: 14
                      }}>
                        Completing lesson...
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          )}

          {currentStep === 'complete' && (
            <div className="lesson-complete-section">
              <div style={{fontSize: 64, marginBottom: 16}}>🎉</div>
              <h3 style={{fontSize: 24, fontWeight: 700, color: '#00d4ff', marginBottom: 8}}>
                Lesson Complete!
              </h3>
              <p style={{color: '#b8c5d1', marginBottom: 24}}>
                You earned {lesson.points} points! 🎯
              </p>
              
              {quizScore !== null && (
                <div style={{marginBottom: 24, padding: 16, background: 'rgba(0, 212, 255, 0.1)', borderRadius: 12}}>
                  <div style={{fontSize: 14, color: '#9aa6b2', marginBottom: 4}}>Quiz Score</div>
                  <div style={{fontSize: 32, fontWeight: 700, color: '#00d4ff'}}>{quizScore}%</div>
                </div>
              )}

              <div className="lesson-complete-actions">
                <button 
                  className="button-primary" 
                  onClick={handleCoachHandoff}
                  style={{width: '100%', marginBottom: 12}}
                >
                  💬 Ask Coach More Questions
                </button>
                <button 
                  className="button-secondary" 
                  onClick={onClose}
                  style={{width: '100%'}}
                >
                  Close
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="lesson-sheet-footer">
          <div className="lesson-progress-bar">
            <div 
              className="lesson-progress-fill"
              style={{width: `${animatedProgress}%`}}
            />
          </div>
          <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: 12, color: '#9aa6b2'}}>
            <span>⏱ {lesson.estMins} min</span>
            <span>⭐ +{lesson.points} points</span>
          </div>
        </div>
      </div>
    </div>
  );
}

