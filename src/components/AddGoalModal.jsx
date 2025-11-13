import React, { useState } from 'react';
import { useTranslation } from '../i18n/useTranslation';

export default function AddGoalModal({ onClose, onCreate }) {
  const { t } = useTranslation();
  const [name, setName] = useState('');
  const [target, setTarget] = useState('');
  const [deadline, setDeadline] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name || !target || !deadline) return;
    
    onCreate({
      name: name.trim(),
      target: Number(target.replace(/[^0-9]/g, '')) || 0,
      deadline: deadline,
      saved: 0
    });
    
    // Reset form
    setName('');
    setTarget('');
    setDeadline('');
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:16}}>
          <h2 style={{fontSize:20,fontWeight:800}}>{t('dashboard.createGoal')}</h2>
          <button 
            className="modal-close" 
            onClick={onClose}
            style={{background:'transparent',border:'none',color:'#9aa6b2',fontSize:24,cursor:'pointer',padding:0,width:32,height:32,display:'flex',alignItems:'center',justifyContent:'center'}}
          >
            ×
          </button>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div style={{marginBottom:12}}>
            <label className="small muted" style={{display:'block',marginBottom:6}}>
              {t('dashboard.goalName')} *
            </label>
            <input
              className="input"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t('dashboard.goalName')}
              required
            />
          </div>
          
          <div style={{marginBottom:12}}>
            <label className="small muted" style={{display:'block',marginBottom:6}}>
              {t('dashboard.targetAmount')} *
            </label>
            <div style={{display:'flex',gap:8,alignItems:'center'}}>
              <span style={{color:'#9aa6b2',fontSize:18}}>₦</span>
              <input
                className="input"
                type="text"
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                placeholder="100000"
                required
                style={{flex:1}}
              />
            </div>
          </div>
          
          <div style={{marginBottom:16}}>
            <label className="small muted" style={{display:'block',marginBottom:6}}>
              {t('dashboard.deadline')} *
            </label>
            <input
              className="input"
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              required
              min={new Date().toISOString().split('T')[0]}
            />
          </div>
          
          <div style={{display:'flex',gap:10}}>
            <button type="button" className="input" onClick={onClose} style={{flex:1}}>
              {t('dashboard.cancel')}
            </button>
            <button type="submit" className="button-primary" style={{flex:1}}>
              {t('dashboard.create')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

