import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import api from '../../services/api';
import FollowButton from './FollowButton';

const SuggestedUsers = () => {
  const { user } = useContext(AuthContext);
  const [suggestedUsers, setSuggestedUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSuggestedUsers();
  }, []);

  const fetchSuggestedUsers = async () => {
    try {
      // Get all users except current user
      const response = await api.get('/users');
      const users = response.data.filter(u => u._id !== user?._id);
      // Randomly select 5 users
      const shuffled = users.sort(() => 0.5 - Math.random());
      setSuggestedUsers(shuffled.slice(0, 5));
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div style={styles.loading}>Loading suggestions...</div>;
  }

  if (suggestedUsers.length === 0) {
    return null;
  }

  return (
    <div style={styles.container}>
      <h4 style={styles.title}>Suggested for you</h4>
      {suggestedUsers.map(suggestedUser => (
        <div key={suggestedUser._id} style={styles.userItem}>
          <div style={styles.userInfo}>
            <div style={styles.avatar}>
              {suggestedUser.fullName?.[0] || 'U'}
            </div>
            <div style={styles.userDetails}>
              <strong style={styles.userName}>{suggestedUser.fullName}</strong>
              <span style={styles.userUsername}>@{suggestedUser.username}</span>
            </div>
          </div>
          <FollowButton 
            userId={suggestedUser._id} 
            currentUserId={user?._id}
            onFollowChange={fetchSuggestedUsers}
          />
        </div>
      ))}
    </div>
  );
};

const styles = {
  container: {
    marginTop: '20px',
    padding: '15px',
    backgroundColor: 'white',
    borderRadius: '8px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
  },
  title: {
    marginBottom: '15px',
    color: '#65676b',
    fontSize: '16px',
  },
  userItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '8px 0',
    borderBottom: '1px solid #f0f0f0',
  },
  userInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  avatar: {
    width: '35px',
    height: '35px',
    borderRadius: '50%',
    backgroundColor: '#1877f2',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    fontSize: '16px',
  },
  userDetails: {
    display: 'flex',
    flexDirection: 'column',
  },
  userName: {
    fontSize: '14px',
  },
  userUsername: {
    fontSize: '12px',
    color: '#65676b',
  },
  loading: {
    padding: '10px',
    color: '#65676b',
    fontSize: '14px',
  },
};

export default SuggestedUsers;