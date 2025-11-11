import React, { useState } from 'react';
import { User } from '../types';
import { SparklesIcon } from './Icons';

interface AuthProps {
  onAuthSuccess: (user: User) => void;
}

const Auth: React.FC<AuthProps> = ({ onAuthSuccess }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }
    
    // Basic email validation
    if (!/\S+@\S+\.\S+/.test(email)) {
        setError('Please enter a valid email address.');
        return;
    }

    const users: User[] = JSON.parse(localStorage.getItem('evi_users') || '[]');

    if (isLogin) {
      const user = users.find(u => u.email === email);
      if (user) {
        localStorage.setItem('evi_currentUser', JSON.stringify(user));
        onAuthSuccess(user);
      } else {
        setError('No account found with this email.');
      }
    } else { // Signup
      const existingUser = users.find(u => u.email === email);
      if (existingUser) {
        setError('An account with this email already exists.');
      } else {
        const displayName = email.split('@')[0];
        const newUser: User = { 
          id: `user-${Date.now()}`, 
          email,
          displayName,
        };
        const updatedUsers = [...users, newUser];
        localStorage.setItem('evi_users', JSON.stringify(updatedUsers));
        localStorage.setItem('evi_currentUser', JSON.stringify(newUser));
        onAuthSuccess(newUser);
      }
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-50 dark:bg-black">
      <div className="w-full max-w-md p-8 space-y-8 bg-white dark:bg-slate-900 rounded-2xl shadow-lg">
        <div className="text-center">
            <SparklesIcon className="w-12 h-12 mx-auto text-blue-500" />
          <h2 className="mt-6 text-3xl font-bold text-gray-900 dark:text-gray-100">
            {isLogin ? 'Sign in to your account' : 'Create a new account'}
          </h2>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            to continue to EVIE
          </p>
        </div>
        
        <div className="flex border-b border-gray-200 dark:border-gray-700">
          <button
            onClick={() => { setIsLogin(true); setError(''); }}
            className={`w-1/2 py-4 text-sm font-medium text-center transition-colors ${isLogin ? 'border-b-2 border-blue-500 text-blue-600 dark:text-blue-400' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'}`}
          >
            Login
          </button>
          <button
            onClick={() => { setIsLogin(false); setError(''); }}
            className={`w-1/2 py-4 text-sm font-medium text-center transition-colors ${!isLogin ? 'border-b-2 border-blue-500 text-blue-600 dark:text-blue-400' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'}`}
          >
            Sign Up
          </button>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4 rounded-md shadow-sm">
            <div>
              <label htmlFor="email-address" className="sr-only">Email address</label>
              <input
                id="email-address"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="relative block w-full px-3 py-3 text-gray-900 placeholder-gray-500 bg-gray-50 dark:bg-slate-800 dark:text-gray-100 border border-gray-300 dark:border-gray-600 rounded-md appearance-none focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                placeholder="Email address"
              />
            </div>
            <div>
              <label htmlFor="password-address" className="sr-only">Password</label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="relative block w-full px-3 py-3 text-gray-900 placeholder-gray-500 bg-gray-50 dark:bg-slate-800 dark:text-gray-100 border border-gray-300 dark:border-gray-600 rounded-md appearance-none focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                placeholder="Password"
              />
            </div>
          </div>
          
          {error && <p className="text-sm text-red-500">{error}</p>}

          <div>
            <button
              type="submit"
              className="group relative flex justify-center w-full px-4 py-3 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              {isLogin ? 'Sign in' : 'Create account'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Auth;