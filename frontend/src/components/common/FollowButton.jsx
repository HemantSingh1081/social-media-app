import React, { useState, useEffect } from 'react';
import api from '../../services/api';

const FollowButton = ({ userId, currentUserId, onFollowChange }) => {
  const [isFollowing, setIsFollowing] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (userId && currentUserId && userId !== currentUserId) {
      checkFollowStatus();
    }
  }, [userId, currentUserId]);

  const checkFollowStatus = async () => {
    try {
      const response = await api.get(`/follow/status/${userId}`);
      setIsFollowing(response.data.isFollowing);
    } catch (error) {
      console.error('Error checking follow status:', error);
    }
  };

  const handleFollow = async () => {
    setLoading(true);
    try {
      if (isFollowing) {
        await api.delete(`/follow/${userId}`);
        setIsFollowing(false);
      } else {
        await api.post(`/follow/${userId}`);
        setIsFollowing(true);
      }
      // Notify parent component
      if (onFollowChange) {
        onFollowChange();
      }
    } catch (error) {
      console.error('Error toggling follow:', error);
    } finally {
      setLoading(false);
    }
  };

  // Don't show button for own profile
  if (userId === currentUserId) {
    return null;
  }

  return (
    <button
      onClick={handleFollow}
      disabled={loading}
      style={{
        ...styles.button,
        backgroundColor: isFollowing ? '#dc3545' : '#1877f2',
      }}
    >
      {loading ? 'Loading...' : (isFollowing ? 'Unfollow' : 'Follow')}
    </button>
  );
};

const styles = {
  button: {
    padding: '8px 20px',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '600',
    transition: 'all 0.3s ease',
  },
};

export default FollowButton;