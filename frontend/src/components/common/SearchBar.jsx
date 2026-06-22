import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

const SearchBar = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const navigate = useNavigate();

  const handleSearch = async (e) => {
    const value = e.target.value;
    setQuery(value);

    if (value.trim().length < 2) {
      setResults([]);
      setShowResults(false);
      return;
    }

    setLoading(true);
    try {
      const response = await api.get(`/search/users?q=${value}`);
      setResults(response.data);
      setShowResults(true);
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUserClick = (userId) => {
    setShowResults(false);
    setQuery('');
    navigate(`/profile/${userId}`);
  };

  return (
    <div style={styles.container}>
      <input
        type="text"
        value={query}
        onChange={handleSearch}
        placeholder="Search users..."
        style={styles.input}
      />
      
      {showResults && (
        <div style={styles.resultsContainer}>
          {loading ? (
            <div style={styles.loading}>Searching...</div>
          ) : results.length === 0 ? (
            <div style={styles.noResults}>No users found</div>
          ) : (
            results.map(user => (
              <div 
                key={user._id} 
                style={styles.resultItem}
                onClick={() => handleUserClick(user._id)}
              >
                <div style={styles.avatar}>
                  {user.fullName?.[0] || 'U'}
                </div>
                <div>
                  <div style={styles.userName}>{user.fullName}</div>
                  <div style={styles.userUsername}>@{user.username}</div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

const styles = {
  container: {
    position: 'relative',
    width: '100%',
  },
  input: {
    width: '100%',
    padding: '10px 15px',
    border: '1px solid #ddd',
    borderRadius: '20px',
    fontSize: '14px',
    outline: 'none',
    backgroundColor: '#f0f2f5',
    transition: 'all 0.3s',
  },
  resultsContainer: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    backgroundColor: 'white',
    borderRadius: '8px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
    marginTop: '5px',
    maxHeight: '300px',
    overflowY: 'auto',
    zIndex: 1000,
  },
  resultItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '10px 15px',
    cursor: 'pointer',
    borderBottom: '1px solid #f0f0f0',
    transition: 'background 0.2s',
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
    fontSize: '14px',
    fontWeight: 'bold',
  },
  userName: {
    fontWeight: '600',
    fontSize: '14px',
  },
  userUsername: {
    fontSize: '12px',
    color: '#65676b',
  },
  loading: {
    padding: '15px',
    textAlign: 'center',
    color: '#65676b',
  },
  noResults: {
    padding: '15px',
    textAlign: 'center',
    color: '#65676b',
  },
};

export default SearchBar;