import { useState } from 'react';
import api from '../api';

const AuthPanel = () => {
  const [authMode, setAuthMode] = useState('LOGIN');
  const [userInputs, setUserInputs] = useState({
    name: '',
    email: '',
    password: '',
    role: 'Member'
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setUserInputs(prev => ({ ...prev, [name]: value }));
  };

  const onFormSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const targetRoute = authMode === 'LOGIN' ? '/auth/login' : '/auth/signup';
      const response = await api.post(targetRoute, userInputs);
      const { data } = response;

      // Storing essential session data
      localStorage.setItem('token', data.token);
      localStorage.setItem('userRole', data.role);
      localStorage.setItem('profileId', data.id);
      localStorage.setItem('displayName', data.name);

      // Force full page reload so App.js re-reads localStorage
      window.location.href = '/dashboard';
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Verification failed. Please try again.';
      alert(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex justify-center items-center min-h-[80vh] px-4">
      <div className="w-full max-w-sm bg-slate-50 border border-slate-200 p-10 rounded-2xl shadow-xl">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-slate-800 text-left">
            {authMode === 'LOGIN' ? 'Welcome Back' : 'Get Started'}
          </h1>
          <p className="text-slate-500 text-sm mt-2">
            {authMode === 'LOGIN' ? 'Enter your credentials to access your tasks.' : 'Create an account to start managing projects.'}
          </p>
        </div>

        <form onSubmit={onFormSubmit} className="flex flex-col gap-5">
          {authMode === 'SIGNUP' && (
            <>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-600 uppercase ml-1">Full Name</label>
                <input
                  name="name"
                  type="text"
                  placeholder="John Doe"
                  required
                  className="p-3 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                  onChange={handleFieldChange}
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-600 uppercase ml-1">Assign Role</label>
                <select
                  name="role"
                  className="p-3 bg-white border border-slate-300 rounded-xl outline-none"
                  onChange={handleFieldChange}
                  value={userInputs.role}
                >
                  <option value="Member">Member</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>
            </>
          )}

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-slate-600 uppercase ml-1">Email Address</label>
            <input
              name="email"
              type="email"
              placeholder="name@example.com"
              required
              className="p-3 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
              onChange={handleFieldChange}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-slate-600 uppercase ml-1">Password</label>
            <input
              name="password"
              type="password"
              placeholder="••••••••"
              required
              className="p-3 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
              onChange={handleFieldChange}
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-slate-900 text-white font-bold p-3 mt-2 rounded-xl hover:bg-slate-800 transition-colors disabled:bg-slate-400"
          >
            {isLoading ? 'Processing...' : (authMode === 'LOGIN' ? 'Log In' : 'Register')}
          </button>
        </form>

        <div className="mt-8 text-center">
          <button
            onClick={() => setAuthMode(authMode === 'LOGIN' ? 'SIGNUP' : 'LOGIN')}
            className="text-indigo-600 font-medium hover:underline transition-all"
          >
            {authMode === 'LOGIN' ? "Don't have an account? Sign up" : 'Return to secure login'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AuthPanel;