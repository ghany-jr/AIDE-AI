import React from 'react';
import { useTranslation } from '../i18n/useTranslation';
import './TransactionLog.css';

export default function TransactionLog({ depositHistory, goals, onClose }) {
  const { t } = useTranslation();
  
  // Sort deposits by date (newest first)
  const sortedDeposits = [...depositHistory].sort((a, b) => {
    return new Date(b.timestamp || b.date) - new Date(a.timestamp || a.date);
  });
  
  // Group deposits by date
  const groupedByDate = sortedDeposits.reduce((acc, deposit) => {
    const date = new Date(deposit.timestamp || deposit.date);
    const dateKey = date.toDateString();
    
    if (!acc[dateKey]) {
      acc[dateKey] = [];
    }
    acc[dateKey].push(deposit);
    return acc;
  }, {});
  
  const getGoalName = (goalId) => {
    const goal = goals.find(g => g.id === goalId);
    return goal?.name || 'Unknown Goal';
  };
  
  const formatDateTime = (timestamp) => {
    const date = new Date(timestamp);
    return {
      date: date.toLocaleDateString('en-US', { 
        weekday: 'short', 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
      }),
      time: date.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: true 
      })
    };
  };
  
  return (
    <div className="transaction-log-overlay" onClick={onClose}>
      <div className="transaction-log-modal" onClick={(e) => e.stopPropagation()}>
        <div className="transaction-log-header">
          <h2>{t('dashboard.transactionLog') || 'Transaction Log'}</h2>
          <button className="transaction-log-close" onClick={onClose}>×</button>
        </div>
        
        <div className="transaction-log-content">
          {sortedDeposits.length === 0 ? (
            <div className="transaction-log-empty">
              <div style={{fontSize:48,marginBottom:16}}>📝</div>
              <div>{t('dashboard.noTransactions') || 'No transactions yet'}</div>
              <div className="small muted" style={{marginTop:8}}>
                {t('dashboard.startSaving') || 'Start saving to see your transaction history'}
              </div>
            </div>
          ) : (
            <div className="transaction-log-list">
              {Object.entries(groupedByDate).map(([dateKey, deposits]) => {
                const totalForDay = deposits.reduce((sum, d) => sum + d.amount, 0);
                const firstDeposit = deposits[0];
                const { date, time } = formatDateTime(firstDeposit.timestamp || firstDeposit.date);
                
                return (
                  <div key={dateKey} className="transaction-log-day-group">
                    <div className="transaction-log-day-header">
                      <div>
                        <div className="transaction-log-day-date">{date}</div>
                        <div className="transaction-log-day-total">
                          Total: ₦{totalForDay.toLocaleString()}
                        </div>
                      </div>
                      <div className="transaction-log-day-count">
                        {deposits.length} {deposits.length === 1 ? 'deposit' : 'deposits'}
                      </div>
                    </div>
                    
                    <div className="transaction-log-day-transactions">
                      {deposits.map((deposit, idx) => {
                        const { time: depositTime } = formatDateTime(deposit.timestamp || deposit.date);
                        return (
                          <div key={idx} className="transaction-log-item">
                            <div className="transaction-log-item-left">
                              <div className="transaction-log-item-time">{depositTime}</div>
                              <div className="transaction-log-item-goal">
                                {getGoalName(deposit.goalId)}
                              </div>
                            </div>
                            <div className="transaction-log-item-amount">
                              +₦{deposit.amount.toLocaleString()}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
        
        {sortedDeposits.length > 0 && (
          <div className="transaction-log-footer">
            <div className="transaction-log-summary">
              <div>
                <div className="small muted">Total Deposits</div>
                <div style={{fontSize:20,fontWeight:700}}>
                  {sortedDeposits.length}
                </div>
              </div>
              <div>
                <div className="small muted">Total Amount</div>
                <div style={{fontSize:20,fontWeight:700}}>
                  ₦{sortedDeposits.reduce((sum, d) => sum + d.amount, 0).toLocaleString()}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

