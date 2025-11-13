import React from 'react';

export default function UserProfile({ user, onClose, signOut }) {
  if (!user) return null;

  const displayName = user.displayName || '';
  const firstName = displayName.split(' ')[0] || displayName || user.email?.split('@')[0] || 'User';
  const lastName = displayName.split(' ').slice(1).join(' ') || '';
  const initial = firstName.charAt(0).toUpperCase();

  return (
    <div className="profile-overlay" onClick={onClose}>
      <div className="profile-modal" onClick={(e) => e.stopPropagation()}>
        <div className="profile-modal-header">
          <h2>Profile</h2>
          <button className="profile-close" onClick={onClose}>×</button>
        </div>
        
        <div className="profile-content">
          <div className="profile-avatar-large">
            {user.photoURL ? (
              <img src={user.photoURL} alt="User avatar" />
            ) : (
              <div className="avatar-initial-large">
                {initial}
              </div>
            )}
          </div>
          
          <div className="profile-info">
            <div className="profile-name">
              {displayName || firstName}
            </div>
            <div className="profile-email">{user.email}</div>
          </div>

          <div className="profile-details">
            <div className="profile-detail-item">
              <div className="profile-detail-label">Account Created</div>
              <div className="profile-detail-value">
                {user.metadata?.creationTime 
                  ? new Date(user.metadata.creationTime).toLocaleDateString('en-US', { 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })
                  : 'Recently'}
              </div>
            </div>
            
            <div className="profile-detail-item">
              <div className="profile-detail-label">Last Sign In</div>
              <div className="profile-detail-value">
                {user.metadata?.lastSignInTime 
                  ? new Date(user.metadata.lastSignInTime).toLocaleDateString('en-US', { 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })
                  : 'Just now'}
              </div>
            </div>
          </div>

          <div className="profile-actions">
            <button className="button-primary" onClick={() => {
              // TODO: Add edit profile functionality
              alert('Edit profile feature coming soon!');
            }}>
              Edit Profile
            </button>
            <button className="button-secondary" onClick={signOut}>
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

