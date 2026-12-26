import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Login() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter both your email and password.');
      return;
    }
    setSubmitting(true);
    try {
      const user = await login(email.trim(), password);
      showToast(`Welcome back, ${user.name.split(' ')[0]}.`);
      navigate(user.role === 'admin' && from === '/' ? '/admin' : from, {
        replace: true,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[75vh] grid grid-cols-1 lg:grid-cols-2">
      <div className="hidden lg:block relative bg-[#1A1815]">
        <img
          src="https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=1200&q=85"
          alt="VYBORA editorial portrait"
          className="w-full h-full object-cover opacity-90"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        <div className="absolute bottom-12 left-12 right-12 text-[#FAF9F7]">
          <p className="text-[11px] uppercase tracking-[0.26em] text-[#D9CFC1]">
            VYBORA Studio
          </p>
          <p className="font-display text-3xl font-semibold mt-2">
            Wear Your Identity.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-md space-y-7">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#8E857A]">
              Member Access
            </p>
            <h1 className="font-display text-3xl font-semibold tracking-tight mt-1">
              Sign In
            </h1>
            <p className="text-sm text-[#6B665F] mt-2">
              Access your orders, saved addresses, and personal archive.
            </p>
          </div>

          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs text-[#6B665F] block mb-1.5">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full px-4 py-3 bg-white border border-[#D9CFC1] text-sm focus:outline-none focus:border-[#111111]"
              />
            </div>

            <div>
              <label className="text-xs text-[#6B665F] block mb-1.5">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full px-4 py-3 bg-white border border-[#D9CFC1] text-sm focus:outline-none focus:border-[#111111]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 bg-[#111111] text-[#FAF9F7] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#262626] transition-colors disabled:opacity-60"
            >
              {submitting ? 'Signing In...' : 'Sign In'}
            </button>
          </form>

          <p className="text-sm text-[#6B665F] text-center">
            New to VYBORA?{' '}
            <Link
              to="/register"
              className="text-[#111111] font-medium border-b border-[#111111] pb-0.5"
            >
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
