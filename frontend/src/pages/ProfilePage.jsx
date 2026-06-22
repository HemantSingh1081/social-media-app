import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import FollowButton from '../components/common/FollowButton';
import EditProfileModal from '../components/common/EditProfileModal';

const ProfilePage = () => {
  const { userId } = useParams();
  const { user: currentUser, setUser } = useContext(AuthContext);
  const [profileUser, setProfileUser] = useState(null);
  const [userPosts, setUserPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);

  useEffect(() => {
    fetchUserProfile();
  }, [userId]);

  const fetchUserProfile = async () => {
    try {
      const userResponse = await api.get(`/users/${userId}`);
      setProfileUser(userResponse.data);

      const postsResponse = await api.get(`/users/${userId}/posts`);
      setUserPosts(postsResponse.data.posts);
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateUser = (updatedUser) => {
    setProfileUser(updatedUser);
    if (setUser) {
      setUser(updatedUser);
    }
  };

  if (loading) return <div style={styles.loading}>Loading...</div>;
  if (!profileUser) return <div>User not found</div>;

  const isOwnProfile = currentUser?._id === profileUser._id;

  return (
    <div style={styles.container}>
      {/* Edit Profile Modal */}
      <EditProfileModal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        onUpdate={handleUpdateUser}
      />

      {/* Profile Header */}
      <div style={styles.profileHeader}>
        <div style={styles.avatarSection}>
          <div style={styles.avatar}>
            {profileUser.fullName?.[0] || 'U'}
          </div>
          {isOwnProfile && (
            <button 
              onClick={() => setShowEditModal(true)}
              style={styles.editButton}
            >
              Edit Profile
            </button>
          )}
        </div>
        
        <div style={styles.profileInfo}>
          <h2>{profileUser.fullName}</h2>
          <p style={styles.username}>@{profileUser.username}</p>
          {profileUser.bio && <p style={styles.bio}>{profileUser.bio}</p>}
          
          <div style={styles.stats}>
            <div>
              <span style={styles.statNumber}>{profileUser.followersCount || 0}</span>
              <span style={styles.statLabel}>Followers</span>
            </div>
            <div>
              <span style={styles.statNumber}>{profileUser.followingCount || 0}</span>
              <span style={styles.statLabel}>Following</span>
            </div>
            <div>
              <span style={styles.statNumber}>{userPosts.length}</span>
              <span style={styles.statLabel}>Posts</span>
            </div>
          </div>

          {!isOwnProfile && (
            <FollowButton 
              userId={profileUser._id} 
              currentUserId={currentUser?._id}
              onFollowChange={fetchUserProfile}
            />
          )}
        </div>
      </div>

      {/* User Posts */}
      <div style={styles.postsSection}>
        <h3 style={styles.postsTitle}>Posts</h3>
        {userPosts.length === 0 ? (
          <div style={styles.noPosts}>No posts yet</div>
        ) : (
          userPosts.map(post => (
            <div key={post._id} style={styles.postCard}>
              {post.image && (
                <img 
                  src={`http://localhost:5000${post.image}`} 
                  alt="Post" 
                  style={styles.postImage}
                />
              )}
              <p style={styles.postContent}>{post.content}</p>
              <div style={styles.postMeta}>
                ❤️ {post.likesCount} Likes • 💬 {post.commentsCount} Comments
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '800px',
    margin: '0 auto',
    padding: '20px',
    backgroundColor: '#f0f2f5',
    minHeight: '100vh',
  },
  profileHeader: {
    display: 'flex',
    gap: '40px',
    padding: '30px',
    backgroundColor: 'white',
    borderRadius: '8px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
    marginBottom: '20px',
  },
  avatarSection: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '10px',
  },
  avatar: {
    width: '120px',
    height: '120px',
    borderRadius: '50%',
    backgroundColor: '#1877f2',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '48px',
    fontWeight: 'bold',
  },
  editButton: {
    padding: '6px 16px',
    backgroundColor: '#1877f2',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '13px',
  },
  profileInfo: {
    flex: 1,
  },
  username: {
    color: '#65676b',
    fontSize: '14px',
    marginBottom: '5px',
  },
  bio: {
    color: '#1a1a1a',
    marginTop: '5px',
    marginBottom: '10px',
  },
  stats: {
    display: 'flex',
    gap: '30px',
    marginTop: '15px',
    marginBottom: '15px',
  },
  statNumber: {
    display: 'block',
    fontSize: '20px',
    fontWeight: 'bold',
  },
  statLabel: {
    fontSize: '12px',
    color: '#65676b',
  },
  postsSection: {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '8px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
  },
  postsTitle: {
    marginBottom: '15px',
    color: '#1a1a1a',
  },
  postCard: {
    padding: '15px',
    borderBottom: '1px solid #eee',
  },
  postImage: {
    maxWidth: '100%',
    maxHeight: '300px',
    borderRadius: '4px',
    marginBottom: '10px',
  },
  postContent: {
    marginBottom: '5px',
  },
  postMeta: {
    color: '#65676b',
    fontSize: '14px',
  },
  loading: {
    textAlign: 'center',
    padding: '50px',
    fontSize: '18px',
  },
  noPosts: {
    textAlign: 'center',
    color: '#65676b',
    padding: '20px',
  },
};

export default ProfilePage;