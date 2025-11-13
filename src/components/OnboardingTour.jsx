import React, { useState, useEffect } from 'react';
import { useTranslation } from '../i18n/useTranslation';

export default function OnboardingTour({ onComplete }) {
  const { t } = useTranslation();
  
  const TOUR_STEPS = [
    {
      id: 'welcome',
      title: t('tour.welcome'),
      description: t('tour.description'),
      position: 'center',
      showSkip: true
    },
    {
      id: 'goals',
      title: t('tour.goals'),
      description: t('tour.goalsDesc'),
      target: 'savings-goals',
      position: 'bottom'
    },
    {
      id: 'tools',
      title: t('tour.tools'),
      description: t('tour.toolsDesc'),
      target: 'quick-tools',
      position: 'bottom'
    },
    {
      id: 'agents',
      title: t('tour.agents'),
      description: t('tour.agentsDesc'),
      target: 'ai-agents',
      position: 'top'
    },
    {
      id: 'complete',
      title: t('tour.complete'),
      description: t('tour.completeDesc'),
      position: 'center',
      showSkip: false
    }
  ];
  const [currentStep, setCurrentStep] = useState(0);
  const [targetElement, setTargetElement] = useState(null);
  const [overlayStyle, setOverlayStyle] = useState({});

  useEffect(() => {
    const step = TOUR_STEPS[currentStep];
    if (step?.target) {
      const element = document.querySelector(`[data-tour="${step.target}"]`);
      setTargetElement(element);
      
      if (element) {
        const rect = element.getBoundingClientRect();
        // Make highlight smaller - just around the element with minimal padding
        const padding = 8;
        const minSize = 60; // Minimum highlight size
        const width = Math.max(minSize, rect.width + padding * 2);
        const height = Math.max(minSize, rect.height + padding * 2);
        
        setOverlayStyle({
          top: `${rect.top + rect.height / 2 - height / 2}px`,
          left: `${rect.left + rect.width / 2 - width / 2}px`,
          width: `${width}px`,
          height: `${height}px`,
        });
      }
    } else {
      setTargetElement(null);
      setOverlayStyle({});
    }
  }, [currentStep]);

  const handleNext = () => {
    if (currentStep < TOUR_STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const handleSkip = () => {
    handleComplete();
  };

  const handleComplete = () => {
    localStorage.setItem('aide_tour_completed', 'true');
    onComplete();
  };

  const step = TOUR_STEPS[currentStep];
  const isCenter = step.position === 'center';

  return (
    <div className="tour-overlay">
      {!isCenter && targetElement && (
        <div 
          className="tour-highlight" 
          style={overlayStyle}
        />
      )}
      
      <div 
        className={`tour-card ${isCenter ? 'tour-card-center' : ''}`}
        style={!isCenter && targetElement ? {
          position: 'fixed',
          top: step.position === 'top' 
            ? `${overlayStyle.top ? parseFloat(overlayStyle.top) - 120 : 100}px`
            : `${overlayStyle.top ? parseFloat(overlayStyle.top) + parseFloat(overlayStyle.height) + 20 : 400}px`,
          left: `${overlayStyle.left || '50%'}`,
          transform: 'translateX(-50%)',
          zIndex: 10001
        } : {}}
      >
        <div className="tour-header">
          <div className="tour-progress">
            {TOUR_STEPS.map((_, idx) => (
              <div 
                key={idx} 
                className={`tour-dot ${idx <= currentStep ? 'active' : ''}`}
              />
            ))}
          </div>
          {step.showSkip && (
            <button className="tour-skip" onClick={handleSkip}>
              {t('tour.skip')}
            </button>
          )}
        </div>
        
        <div className="tour-content">
          <h2 className="tour-title">{step.title}</h2>
          <p className="tour-description">{step.description}</p>
        </div>
        
        <div className="tour-actions">
          {currentStep > 0 && (
            <button 
              className="tour-button tour-button-secondary" 
              onClick={() => setCurrentStep(currentStep - 1)}
            >
              {t('tour.back')}
            </button>
          )}
          <button 
            className="tour-button tour-button-primary" 
            onClick={handleNext}
          >
            {currentStep === TOUR_STEPS.length - 1 ? t('tour.getStarted') : t('tour.next')}
          </button>
        </div>
      </div>
    </div>
  );
}

