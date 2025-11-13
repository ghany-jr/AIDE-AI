import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import FinCoachChat from '../features/fincoach/FinCoachChat';
import LiveConversation from '../features/fincoach/LiveConversation';
import GroundedSearch from '../features/fincoach/GroundedSearch';
import FinBudgetAnalyzer from '../features/fincoach/FinBudgetAnalyzer';
import AudioTranscriber from '../features/fincoach/AudioTranscriber';
import {
  ChatIcon,
  MicIcon,
  SearchIcon,
  CalculatorIcon,
  NoteIcon,
} from '../features/fincoach/Icons';

const tabs = [
  { id: 'chat', label: 'Chat Coach', icon: ChatIcon },
  { id: 'live', label: 'Live Talk', icon: MicIcon },
  { id: 'search', label: 'Research', icon: SearchIcon },
  { id: 'analyzer', label: 'Budget Analyzer', icon: CalculatorIcon },
  { id: 'transcriber', label: 'Transcribe', icon: NoteIcon },
];

const FinCoachHub = ({ user, signOut }) => {
  const [activeTab, setActiveTab] = useState('chat');
  const navigate = useNavigate();

  // Check for lesson parameter in URL
  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const lessonId = params.get('lesson');
    if (lessonId) {
      // Ensure chat tab is active when coming from lesson
      setActiveTab('chat');
    }
  }, []);

  const renderContent = () => {
    switch (activeTab) {
      case 'chat':
        return <FinCoachChat />;
      case 'live':
        return <LiveConversation />;
      case 'search':
        return <GroundedSearch />;
      case 'analyzer':
        return <FinBudgetAnalyzer />;
      case 'transcriber':
        return <AudioTranscriber />;
      default:
        return <FinCoachChat />;
    }
  };

  return (
    <div className="fin-page">
      <header className="fin-page-header">
        <div className="fin-header-left">
          <button type="button" className="ai-button ghost" onClick={() => navigate('/app')}>
            ← Back to dashboard
          </button>
          <div className="fin-brand">
            <img src="/logo.png" alt="aide logo" className="logo" />
            <div>
              <h1>FinCoach AI</h1>
              <p>Your AI money mentor hub.</p>
            </div>
          </div>
        </div>
        <div className="fin-header-right" style={{display:'flex',alignItems:'center',gap:12}}>
          {user && (
            <div style={{display:'flex',alignItems:'center',gap:8}}>
              {user.photoURL ? (
                <img src={user.photoURL} alt="User" style={{width:32,height:32,borderRadius:'50%',border:'2px solid rgba(123,97,255,0.3)'}} />
              ) : (
                <div style={{
                  width:32,
                  height:32,
                  borderRadius:'50%',
                  background:'linear-gradient(135deg,#7b61ff,#00d4ff)',
                  display:'flex',
                  alignItems:'center',
                  justifyContent:'center',
                  color:'#021',
                  fontWeight:700,
                  fontSize:14,
                  border:'2px solid rgba(123,97,255,0.3)'
                }}>
                  {(() => {
                    const displayName = user.displayName || '';
                    const firstName = displayName.split(' ')[0] || displayName || user.email?.split('@')[0] || 'U';
                    return firstName.charAt(0).toUpperCase();
                  })()}
                </div>
              )}
              <span style={{color:'#e6eef8',fontSize:14,fontWeight:500}}>
                {(() => {
                  const displayName = user.displayName || '';
                  const firstName = displayName.split(' ')[0] || displayName || user.email?.split('@')[0] || 'User';
                  return firstName;
                })()}
              </span>
            </div>
          )}
          <button type="button" className="ai-button outline" onClick={signOut}>
            Sign out
          </button>
        </div>
      </header>

      <main className="fin-main">
        <nav className="fin-tabs">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                type="button"
                key={tab.id}
                className={`fin-tab ${isActive ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <Icon />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
        <section className="fin-content">{renderContent()}</section>
      </main>
    </div>
  );
};

export default FinCoachHub;



