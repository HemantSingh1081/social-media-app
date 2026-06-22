import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import api from '../../services/api';

const CommentSection = ({ postId }) => {
  const { user } = useContext(AuthContext);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [showComments, setShowComments] = useState(false);

  useEffect(() => {
    if (showComments) {
      fetchComments();
    }
  }, [showComments]);

  const fetchComments = async () => {
    try {
      const response = await api.get(`/posts/${postId}/comments`);
      setComments(response.data.comments);
    } catch (error) {
      console.error('Error fetching comments:', error);
    } finally {
      setLoading(false);
    }
  };

  const addComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      const response = await api.post(`/posts/${postId}/comments`, {
        content: newComment
      });
      setComments([response.data.comment, ...comments]);
      setNewComment('');
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };

  const deleteComment = async (commentId) => {
    if (!window.confirm('Delete this comment?')) return;

    try {
      await api.delete(`/comments/${commentId}`);
      setComments(comments.filter(c => c._id !== commentId));
    } catch (error) {
      console.error('Error deleting comment:', error);
    }
  };

  const toggleComments = () => {
    setShowComments(!showComments);
    if (!showComments) {
      fetchComments();
    }
  };

  return (
    <div style={styles.container}>
      <button onClick={toggleComments} style={styles.toggleButton}>
        💬 {comments.length} Comments
      </button>

      {showComments && (
        <div style={styles.commentSection}>
          <form onSubmit={addComment} style={styles.commentForm}>
            <input
              type="text"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Write a comment..."
              style={styles.commentInput}
            />
            <button type="submit" style={styles.submitButton}>Post</button>
          </form>

          <div style={styles.commentsList}>
            {loading ? (
              <div style={styles.loadingText}>Loading comments...</div>
            ) : comments.length === 0 ? (
              <div style={styles.noComments}>No comments yet</div>
            ) : (
              comments.map(comment => (
                <div key={comment._id} style={styles.commentItem}>
                  <div style={styles.commentHeader}>
                    <strong style={styles.commentAuthor}>{comment.author?.fullName}</strong>
                    <span style={styles.commentUsername}>@{comment.author?.username}</span>
                    {comment.author?._id === user?._id && (
                      <button 
                        onClick={() => deleteComment(comment._id)}
                        style={styles.deleteButton}
                      >
                        Delete
                      </button>
                    )}
                  </div>
                  <p style={styles.commentContent}>{comment.content}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  container: {
    marginTop: '8px',
  },
  toggleButton: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: '#999',
    fontSize: '13px',
    padding: '4px 0',
    fontFamily: 'Manrope, sans-serif',
    transition: 'color 0.3s ease',
  },
  commentSection: {
    marginTop: '10px',
    paddingTop: '10px',
    borderTop: '1px solid rgba(0,0,0,0.04)',
  },
  commentForm: {
    display: 'flex',
    gap: '10px',
    marginBottom: '12px',
  },
  commentInput: {
    flex: 1,
    padding: '10px 16px',
    background: 'rgba(0, 0, 0, 0.02)',
    border: '1px solid rgba(0,0,0,0.04)',
    borderRadius: '30px',
    fontSize: '13px',
    fontFamily: 'Manrope, sans-serif',
    outline: 'none',
    transition: 'all 0.3s ease',
  },
  submitButton: {
    padding: '8px 20px',
    background: 'linear-gradient(135deg, #5b8c7a, #4a7a68)',
    color: 'white',
    border: 'none',
    borderRadius: '30px',
    cursor: 'pointer',
    fontSize: '13px',
    fontWeight: 600,
    fontFamily: 'Manrope, sans-serif',
    transition: 'all 0.3s ease',
  },
  commentsList: {
    maxHeight: '300px',
    overflowY: 'auto',
  },
  commentItem: {
    padding: '10px 14px',
    background: 'rgba(0,0,0,0.01)',
    borderRadius: '12px',
    marginBottom: '8px',
  },
  commentHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '4px',
    flexWrap: 'wrap',
  },
  commentAuthor: {
    fontSize: '13px',
    fontWeight: 600,
    color: '#1a1a1a',
    fontFamily: 'Manrope, sans-serif',
  },
  commentUsername: {
    fontSize: '11px',
    color: '#999',
    fontFamily: 'Manrope, sans-serif',
  },
  commentContent: {
    margin: '4px 0 0 0',
    fontSize: '13px',
    color: '#1a1a1a',
    lineHeight: 1.5,
    fontFamily: 'Manrope, sans-serif',
  },
  deleteButton: {
    marginLeft: 'auto',
    padding: '2px 10px',
    backgroundColor: 'rgba(220, 53, 69, 0.08)',
    color: '#dc3545',
    border: 'none',
    borderRadius: '12px',
    fontSize: '11px',
    cursor: 'pointer',
    fontFamily: 'Manrope, sans-serif',
    transition: 'all 0.3s ease',
  },
  noComments: {
    textAlign: 'center',
    color: '#999',
    padding: '16px',
    fontSize: '13px',
    fontFamily: 'Manrope, sans-serif',
  },
  loadingText: {
    textAlign: 'center',
    color: '#999',
    padding: '8px',
    fontSize: '13px',
    fontFamily: 'Manrope, sans-serif',
  },
};

export default CommentSection;