import React, { useState, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const Register = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    fullName: '',
  });
  const [error, setError] = useState('');
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const result = await register(formData);
    if (result.success) {
      navigate('/');
    } else {
      setError(result.error);
    }
  };

  return (
    <div style={styles.container}>
      <div className="live-background">
        <div className="shape shape-1"></div>
        <div className="shape shape-2"></div>
        <div className="shape shape-3"></div>
      </div>

      <div style={{...styles.card, ...styles.glassPanel}}>
        <div style={styles.header}>
          <span style={styles.icon}>✦</span>
          <h1 style={styles.title}>Create Account</h1>
          <p style={styles.subtitle}>Join the community</p>
        </div>

        {error && <div style={styles.error}>{error}</div>}

        <form onSubmit={handleSubmit} style={styles.form}>
          <input
            type="text"
            name="fullName"
            placeholder="Full Name"
            value={formData.fullName}
            onChange={handleChange}
            required
            style={styles.input}
          />
          <input
            type="text"
            name="username"
            placeholder="Username"
            value={formData.username}
            onChange={handleChange}
            required
            style={styles.input}
          />
          <input
            type="email"
            name="email"
            placeholder="Email address"
            value={formData.email}
            onChange={handleChange}
            required
            style={styles.input}
          />
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            required
            style={styles.input}
          />
          <button type="submit" style={styles.button}>
            Create Account
          </button>
        </form>

        <p style={styles.linkText}>
          Already have an account? <Link to="/login" style={styles.link}>Sign In</Link>
        </p>
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
    padding: '20px',
    position: 'relative',
    overflow: 'hidden',
    background: '#f5f0eb',
  },
  glassPanel: {
    background: 'rgba(255, 255, 255, 0.85)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    border: '1px solid rgba(255, 255, 255, 0.5)',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.6)',
    borderRadius: '24px',
  },
  card: {
    padding: '40px',
    width: '100%',
    maxWidth: '400px',
    zIndex: 1,
    animation: 'fadeInUp 0.6s ease-out',
  },
  header: {
    textAlign: 'center',
    marginBottom: '32px',
  },
  icon: {
    fontSize: '40px',
    display: 'block',
    marginBottom: '8px',
    color: '#5b8c7a',
  },
  title: {
    fontSize: '28px',
    fontWeight: 700,
    color: '#1a1a1a',
    fontFamily: 'Manrope, sans-serif',
    letterSpacing: '-0.5px',
  },
  subtitle: {
    fontSize: '15px',
    color: '#999',
    fontFamily: 'Manrope, sans-serif',
    marginTop: '4px',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  input: {
    width: '100%',
    padding: '14px 18px',
    background: 'rgba(255, 255, 255, 0.6)',
    backdropFilter: 'blur(10px)',
    border: '1px solid rgba(255, 255, 255, 0.3)',
    borderRadius: '30px',
    fontFamily: 'Manrope, sans-serif',
    fontSize: '14px',
    color: '#1a1a1a',
    transition: 'all 0.3s ease',
    outline: 'none',
    boxSizing: 'border-box',
  },
  button: {
    padding: '14px',
    background: 'linear-gradient(135deg, #5b8c7a, #4a7a68)',
    color: 'white',
    border: 'none',
    borderRadius: '30px',
    fontFamily: 'Manrope, sans-serif',
    fontSize: '16px',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    boxShadow: '0 4px 20px rgba(91, 140, 122, 0.25)',
    marginTop: '4px',
  },
  error: {
    background: 'rgba(220, 53, 69, 0.08)',
    color: '#dc3545',
    padding: '12px',
    borderRadius: '12px',
    marginBottom: '16px',
    textAlign: 'center',
    fontSize: '14px',
    border: '1px solid rgba(220, 53, 69, 0.1)',
    fontFamily: 'Manrope, sans-serif',
  },
  linkText: {
    textAlign: 'center',
    marginTop: '20px',
    color: '#999',
    fontSize: '14px',
    fontFamily: 'Manrope, sans-serif',
  },
  link: {
    color: '#5b8c7a',
    fontWeight: 600,
    textDecoration: 'none',
  },
};

export default Register;