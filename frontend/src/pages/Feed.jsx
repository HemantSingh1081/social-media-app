import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import CommentSection from '../components/posts/CommentSection';

const Feed = () => {
  const { user, logout } = useContext(AuthContext);
  const [posts, setPosts] = useState([]);
  const [newPost, setNewPost] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      const response = await api.get('/posts');
      setPosts(response.data.posts);
    } catch (error) {
      console.error('Error fetching posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const createPost = async (e) => {
    e.preventDefault();
    if (!newPost.trim()) return;

    try {
      const response = await api.post('/posts', { content: newPost });
      setPosts([response.data.post, ...posts]);
      setNewPost('');
    } catch (error) {
      console.error('Error creating post:', error);
    }
  };

  const likePost = async (postId) => {
    try {
      const response = await api.post(`/posts/${postId}/like`);
      setPosts(posts.map(post => 
        post._id === postId 
          ? { ...post, likesCount: response.data.likesCount }
          : post
      ));
    } catch (error) {
      console.error('Error liking post:', error);
    }
  };

  const deletePost = async (postId) => {
    if (!window.confirm('Delete this post?')) return;
    try {
      await api.delete(`/posts/${postId}`);
      setPosts(posts.filter(post => post._id !== postId));
    } catch (error) {
      console.error('Error deleting post:', error);
    }
  };

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.loadingSpinner}></div>
        <p style={styles.loadingText}>Loading your feed...</p>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {/* Live Background */}
      <div className="live-background">
        <div className="shape shape-1"></div>
        <div className="shape shape-2"></div>
        <div className="shape shape-3"></div>
      </div>

      <div style={styles.contentWrapper}>
        {/* Left Sidebar */}
        <aside style={styles.sidebar}>
          {/* Logo */}
          <div style={styles.logo}>
            <span style={styles.logoIcon}>✦</span>
            <span style={styles.logoText}>SocialApp</span>
          </div>

          {/* Search */}
          <div style={styles.searchContainer}>
            <input
              type="text"
              placeholder="Search people..."
              style={styles.searchInput}
            />
            <span style={styles.searchIcon}>🔍</span>
          </div>

          {/* Profile Card */}
          <div style={{...styles.profileCard, ...styles.glassPanel}}>
            <Link to={`/profile/${user?._id}`} style={styles.profileLink}>
              <div style={styles.avatarContainer}>
                {user?.avatar && user.avatar !== 'default-avatar.png' ? (
                  <img 
                    src={`http://localhost:5000${user.avatar}`} 
                    alt={user?.fullName}
                    style={styles.avatarImage}
                  />
                ) : (
                  <div style={styles.avatarPlaceholder}>
                    {user?.fullName?.[0] || 'U'}
                  </div>
                )}
              </div>
              <h3 style={styles.profileName}>{user?.fullName}</h3>
              <p style={styles.profileUsername}>@{user?.username}</p>
            </Link>
            
            <div style={styles.stats}>
              <div style={styles.statItem}>
                <span style={styles.statNumber}>{user?.followersCount || 0}</span>
                <span style={styles.statLabel}>Followers</span>
              </div>
              <div style={styles.statDivider}></div>
              <div style={styles.statItem}>
                <span style={styles.statNumber}>{user?.followingCount || 0}</span>
                <span style={styles.statLabel}>Following</span>
              </div>
            </div>
            
            <button onClick={logout} style={styles.logoutButton}>
              Logout →
            </button>
          </div>

          {/* Suggested Users */}
          <div style={{...styles.suggestedCard, ...styles.glassPanel}}>
            <h4 style={styles.suggestedTitle}>Suggested for you</h4>
            {[
              { name: 'Priya Sharma', username: 'priya_designs' },
              { name: 'Amit Kumar', username: 'amit_photography' },
              { name: 'Neha Singh', username: 'neha_travels' },
            ].map((suggested, index) => (
              <div key={index} style={styles.suggestedItem}>
                <div style={styles.suggestedAvatar}>
                  {suggested.name[0]}
                </div>
                <div style={styles.suggestedInfo}>
                  <span style={styles.suggestedName}>{suggested.name}</span>
                  <span style={styles.suggestedUsername}>@{suggested.username}</span>
                </div>
                <button style={styles.followOutlineBtn}>Follow</button>
              </div>
            ))}
          </div>
        </aside>

        {/* Main Feed */}
        <main style={styles.mainContent}>
          {/* Create Post */}
          <div style={{...styles.createPost, ...styles.glassPanel}}>
            <form onSubmit={createPost} style={styles.createPostForm}>
              <div style={styles.createPostHeader}>
                <div style={styles.createPostAvatar}>
                  {user?.fullName?.[0] || 'U'}
                </div>
                <input
                  type="text"
                  value={newPost}
                  onChange={(e) => setNewPost(e.target.value)}
                  placeholder="What's on your mind?"
                  style={styles.createPostInput}
                />
              </div>
              <div style={styles.createPostActions}>
                <div style={styles.createPostIcons}>
                  <button type="button" style={styles.iconBtn}>📷</button>
                  <button type="button" style={styles.iconBtn}>🎬</button>
                  <button type="button" style={styles.iconBtn}>📎</button>
                </div>
                <button type="submit" style={styles.postBtn}>
                  Post
                </button>
              </div>
            </form>
          </div>

          {/* Posts Feed */}
          <div style={styles.postsFeed}>
            {posts.length === 0 ? (
              <div style={{...styles.noPosts, ...styles.glassPanel}}>
                <span style={styles.noPostsIcon}>📝</span>
                <h3 style={styles.noPostsTitle}>No posts yet</h3>
                <p style={styles.noPostsText}>Be the first to share something!</p>
              </div>
            ) : (
              posts.map((post, index) => (
                <div 
                  key={post._id} 
                  style={{...styles.postCard, ...styles.glassPanel}}
                  className={`fade-in fade-in-delay-${(index % 3) + 1}`}
                >
                  {/* Post Header */}
                  <div style={styles.postHeader}>
                    <Link to={`/profile/${post.author?._id}`} style={styles.postAuthorLink}>
                      <div style={styles.postAvatar}>
                        {post.author?.fullName?.[0] || 'U'}
                      </div>
                      <div style={styles.postAuthorInfo}>
                        <span style={styles.postAuthorName}>{post.author?.fullName}</span>
                        <span style={styles.postAuthorUsername}>@{post.author?.username}</span>
                      </div>
                    </Link>
                    <span style={styles.postTime}>2h ago</span>
                    {post.author?._id === user?._id && (
                      <button onClick={() => deletePost(post._id)} style={styles.postMenuBtn}>
                        ⋮
                      </button>
                    )}
                  </div>

                  {/* Post Content */}
                  <p style={styles.postContent}>{post.content}</p>

                  {/* Post Image */}
                  {post.image && (
                    <div style={styles.postImageContainer}>
                      <img 
                        src={`http://localhost:5000${post.image}`} 
                        alt="Post" 
                        style={styles.postImage}
                      />
                    </div>
                  )}

                  {/* Post Stats */}
                  <div style={styles.postStats}>
                    <span>❤️ {post.likesCount} Likes</span>
                    <span>💬 {post.commentsCount} Comments</span>
                  </div>

                  {/* Post Actions */}
                  <div style={styles.postActions}>
                    <button 
                      onClick={() => likePost(post._id)} 
                      style={styles.actionBtn}
                    >
                      <span>❤️</span> Like
                    </button>
                    <button style={styles.actionBtn}>
                      <span>💬</span> Comment
                    </button>
                    <button style={styles.actionBtn}>
                      <span>↗️</span> Share
                    </button>
                  </div>

                  {/* Comment Section */}
                  <CommentSection postId={post._id} />
                </div>
              ))
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

const styles = {
  container: {
    minHeight: '100vh',
    position: 'relative',
    zIndex: 1,
  },
  contentWrapper: {
    display: 'flex',
    maxWidth: '1280px',
    margin: '0 auto',
    padding: '24px 32px',
    gap: '32px',
    position: 'relative',
    zIndex: 1,
  },
  sidebar: {
    width: '320px',
    flexShrink: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    position: 'sticky',
    top: '24px',
    height: 'fit-content',
    maxHeight: 'calc(100vh - 48px)',
    overflowY: 'auto',
  },
  glassPanel: {
    background: 'rgba(255, 255, 255, 0.72)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    border: '1px solid rgba(255, 255, 255, 0.5)',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.6)',
    borderRadius: '20px',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '4px 0',
  },
  logoIcon: {
    fontSize: '28px',
    color: '#5b8c7a',
  },
  logoText: {
    fontSize: '24px',
    fontWeight: 700,
    color: '#1a1a1a',
    letterSpacing: '-0.5px',
    fontFamily: 'Manrope, sans-serif',
  },
  searchContainer: {
    position: 'relative',
  },
  searchInput: {
    width: '100%',
    padding: '12px 18px 12px 44px',
    background: 'rgba(255, 255, 255, 0.6)',
    backdropFilter: 'blur(10px)',
    border: '1px solid rgba(255, 255, 255, 0.3)',
    borderRadius: '30px',
    fontFamily: 'Manrope, sans-serif',
    fontSize: '14px',
    color: '#1a1a1a',
    transition: 'all 0.3s ease',
    outline: 'none',
  },
  searchIcon: {
    position: 'absolute',
    left: '16px',
    top: '50%',
    transform: 'translateY(-50%)',
    color: '#999',
    fontSize: '16px',
    opacity: 0.6,
  },
  profileCard: {
    padding: '24px',
    textAlign: 'center',
  },
  profileLink: {
    textDecoration: 'none',
    color: 'inherit',
  },
  avatarContainer: {
    width: '80px',
    height: '80px',
    borderRadius: '50%',
    margin: '0 auto 12px',
    overflow: 'hidden',
    border: '3px solid rgba(91, 140, 122, 0.2)',
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.06)',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  avatarPlaceholder: {
    width: '100%',
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '32px',
    fontWeight: 600,
    color: 'white',
    background: 'linear-gradient(135deg, #5b8c7a, #4a7a68)',
  },
  profileName: {
    fontSize: '18px',
    fontWeight: 600,
    color: '#1a1a1a',
    marginBottom: '2px',
    fontFamily: 'Manrope, sans-serif',
  },
  profileUsername: {
    fontSize: '14px',
    color: '#999',
    fontWeight: 400,
    fontFamily: 'Manrope, sans-serif',
  },
  stats: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    margin: '16px 0',
    gap: '20px',
  },
  statItem: {
    textAlign: 'center',
  },
  statNumber: {
    display: 'block',
    fontSize: '20px',
    fontWeight: 700,
    color: '#1a1a1a',
    fontFamily: 'Manrope, sans-serif',
  },
  statLabel: {
    fontSize: '12px',
    color: '#999',
    fontWeight: 400,
    fontFamily: 'Manrope, sans-serif',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  statDivider: {
    width: '1px',
    height: '30px',
    background: 'rgba(0,0,0,0.06)',
  },
  logoutButton: {
    background: 'none',
    border: 'none',
    color: '#7a5b8c',
    fontFamily: 'Manrope, sans-serif',
    fontSize: '14px',
    fontWeight: 500,
    cursor: 'pointer',
    padding: '4px 0',
    transition: 'all 0.3s ease',
  },
  suggestedCard: {
    padding: '20px',
  },
  suggestedTitle: {
    fontSize: '14px',
    fontWeight: 600,
    color: '#1a1a1a',
    marginBottom: '16px',
    fontFamily: 'Manrope, sans-serif',
    letterSpacing: '-0.2px',
  },
  suggestedItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '8px 0',
  },
  suggestedAvatar: {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #5b8c7a, #4a7a68)',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '14px',
    fontWeight: 600,
    flexShrink: 0,
  },
  suggestedInfo: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
  },
  suggestedName: {
    fontSize: '13px',
    fontWeight: 600,
    color: '#1a1a1a',
    fontFamily: 'Manrope, sans-serif',
  },
  suggestedUsername: {
    fontSize: '11px',
    color: '#999',
    fontFamily: 'Manrope, sans-serif',
  },
  followOutlineBtn: {
    padding: '4px 14px',
    background: 'transparent',
    border: '1.5px solid #5b8c7a',
    borderRadius: '20px',
    color: '#5b8c7a',
    fontSize: '12px',
    fontWeight: 600,
    cursor: 'pointer',
    fontFamily: 'Manrope, sans-serif',
    transition: 'all 0.3s ease',
  },
  mainContent: {
    flex: 1,
    maxWidth: '600px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  createPost: {
    padding: '20px',
  },
  createPostForm: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  createPostHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  createPostAvatar: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #5b8c7a, #4a7a68)',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '16px',
    fontWeight: 600,
    flexShrink: 0,
  },
  createPostInput: {
    flex: 1,
    padding: '10px 16px',
    background: 'rgba(0, 0, 0, 0.02)',
    border: 'none',
    borderRadius: '30px',
    fontFamily: 'Manrope, sans-serif',
    fontSize: '14px',
    color: '#1a1a1a',
    outline: 'none',
    transition: 'all 0.3s ease',
  },
  createPostActions: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: '12px',
    borderTop: '1px solid rgba(0,0,0,0.04)',
  },
  createPostIcons: {
    display: 'flex',
    gap: '8px',
  },
  iconBtn: {
    background: 'none',
    border: 'none',
    fontSize: '20px',
    cursor: 'pointer',
    padding: '4px 8px',
    borderRadius: '8px',
    transition: 'all 0.3s ease',
    opacity: 0.6,
  },
  postBtn: {
    padding: '8px 24px',
    background: 'linear-gradient(135deg, #5b8c7a, #4a7a68)',
    color: 'white',
    border: 'none',
    borderRadius: '30px',
    fontFamily: 'Manrope, sans-serif',
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    boxShadow: '0 4px 20px rgba(91, 140, 122, 0.25)',
    animation: 'pulseGlow 3s ease-in-out infinite',
  },
  postsFeed: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  postCard: {
    padding: '20px',
    transition: 'all 0.3s ease',
  },
  postHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '12px',
  },
  postAuthorLink: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    textDecoration: 'none',
    flex: 1,
  },
  postAvatar: {
    width: '44px',
    height: '44px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #5b8c7a, #4a7a68)',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '18px',
    fontWeight: 600,
    flexShrink: 0,
  },
  postAuthorInfo: {
    display: 'flex',
    flexDirection: 'column',
  },
  postAuthorName: {
    fontSize: '15px',
    fontWeight: 600,
    color: '#1a1a1a',
    fontFamily: 'Manrope, sans-serif',
  },
  postAuthorUsername: {
    fontSize: '12px',
    color: '#999',
    fontFamily: 'Manrope, sans-serif',
  },
  postTime: {
    fontSize: '12px',
    color: '#999',
    fontFamily: 'Manrope, sans-serif',
  },
  postMenuBtn: {
    background: 'none',
    border: 'none',
    fontSize: '18px',
    cursor: 'pointer',
    color: '#999',
    padding: '0 4px',
  },
  postContent: {
    fontSize: '15px',
    lineHeight: 1.6,
    color: '#1a1a1a',
    marginBottom: '12px',
    fontFamily: 'Manrope, sans-serif',
  },
  postImageContainer: {
    borderRadius: '12px',
    overflow: 'hidden',
    marginBottom: '12px',
  },
  postImage: {
    width: '100%',
    maxHeight: '400px',
    objectFit: 'cover',
  },
  postStats: {
    display: 'flex',
    gap: '20px',
    fontSize: '13px',
    color: '#999',
    padding: '8px 0',
    borderTop: '1px solid rgba(0,0,0,0.04)',
    borderBottom: '1px solid rgba(0,0,0,0.04)',
    fontFamily: 'Manrope, sans-serif',
  },
  postActions: {
    display: 'flex',
    gap: '8px',
    paddingTop: '8px',
  },
  actionBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    background: 'none',
    border: 'none',
    padding: '8px 16px',
    borderRadius: '30px',
    cursor: 'pointer',
    fontSize: '13px',
    color: '#666',
    fontFamily: 'Manrope, sans-serif',
    transition: 'all 0.3s ease',
  },
  noPosts: {
    padding: '60px 20px',
    textAlign: 'center',
  },
  noPostsIcon: {
    fontSize: '48px',
    display: 'block',
    marginBottom: '16px',
  },
  noPostsTitle: {
    fontSize: '18px',
    fontWeight: 600,
    color: '#1a1a1a',
    marginBottom: '8px',
    fontFamily: 'Manrope, sans-serif',
  },
  noPostsText: {
    fontSize: '14px',
    color: '#999',
    fontFamily: 'Manrope, sans-serif',
  },
  loadingContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    background: '#f5f0eb',
  },
  loadingSpinner: {
    width: '40px',
    height: '40px',
    border: '3px solid rgba(91, 140, 122, 0.1)',
    borderTopColor: '#5b8c7a',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
    marginBottom: '16px',
  },
  loadingText: {
    fontFamily: 'Manrope, sans-serif',
    fontSize: '14px',
    color: '#999',
  },
};

export default Feed;