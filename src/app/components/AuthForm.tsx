import { useState, ChangeEvent } from 'react';
import axios from 'axios';

interface AuthFormProps {
  isRegistering: boolean;
  onToggle: () => void;
  setMessage: (message: string) => void;
  setIsLoggedIn: (isLoggedIn: boolean) => void;
  fetchVideos: () => void;
  message: string;
}

const AuthForm = ({ isRegistering, onToggle, setMessage, setIsLoggedIn, fetchVideos, message }: AuthFormProps) => {
  const [username, setUsername] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');

  const validateEmail = (email: string) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  const handleSubmit = async () => {
    // Client-side validation
    if (isRegistering) {
      if (!username || !email || !password) {
        setMessage('Username, email and password are required.');
        return;
      }
      if (!validateEmail(email)) {
        setMessage('Please enter a valid email address.');
        return;
      }
    } else {
      if (!username || !password) {
        setMessage('Username and password are required.');
        return;
      }
    }

    try {
      if (isRegistering) {
        // Register new user
        const response = await axios.post('/api/register', {
          username,
          email,
          password,
        });
        setMessage(response.data.message);
      } else {
        // Log in existing user
        const response = await axios.post('/api/login', {
          username,
          password,
        });
        // Check if the response contains a token
        if (response.data.token) {
          // Store the token in local storage
          localStorage.setItem('token', response.data.token);
          // Set logged in state
          setIsLoggedIn(true);
          // Set the message to null
          setMessage('');
          // Fetch the videos
          fetchVideos();
        } else {
          setMessage('An unexpected error occurred');
        }
      }
    } catch (error: unknown) {
      // Extract the error message from the response
      const errorMessage = error.response?.data?.error || 'An unexpected error occurred';
      setMessage(errorMessage);
    }
  };

  return (
    <div className="form">
      {isRegistering && (
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e: ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
        />
      )}
      <input
        type="text"
        placeholder="Username"
        value={username}
        onChange={(e: ChangeEvent<HTMLInputElement>) => setUsername(e.target.value)}
      />
      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e: ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
      />
      <button onClick={handleSubmit}>{isRegistering ? 'Register' : 'Login'}</button>
      <p style={{ marginTop: '2rem' }}>
        {isRegistering ? 'Already have an account?' : "Don't have an account?"}
        <button onClick={onToggle}>
          {isRegistering ? 'Login' : 'Register'}
        </button>
      </p>
      {message && <p className="message">{message}</p>}
    </div>
  );
};

export default AuthForm;