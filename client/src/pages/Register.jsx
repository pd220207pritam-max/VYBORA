import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Register() {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const user = await register(form.name.trim(), form.email.trim(), form.password);
      showToast(`Welcome to VYBORA, ${user.name.split(' ')[0]}.`);
      navigate('/profile', { replace: true });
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
          src="https://images.unsplash.com/photo-1485968579580-b6d095142e6e?auto=format&fit=crop&w=1200&q=85"
          alt="VYBORA lookbook"
          className="w-full h-full object-cover opacity-90"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        <div className="absolute bottom-12 left-12 right-12 text-[#FAF9F7]">
          <p className="text-[11px] uppercase tracking-[0.26em] text-[#D9CFC1]">
            Join the Edit
          </p>
          <p className="font-display text-3xl font-semibold mt-2">
            Crafted for modern identity.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-md space-y-7">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#8E857A]">
              New Account
            </p>
            <h1 className="font-display text-3xl font-semibold tracking-tight mt-1">
              Create Account
            </h1>
            <p className="text-sm text-[#6B665F] mt-2">
              Faster checkout, order tracking, and exclusive early access drops.
            </p>
          </div>

          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs text-[#6B665F] block mb-1.5">Full Name</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Maya Sharma"
                className="w-full px-4 py-3 bg-white border border-[#D9CFC1] text-sm focus:outline-none focus:border-[#111111]"
              />
            </div>

            <div>
              <label className="text-xs text-[#6B665F] block mb-1.5">Email Address</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="name@example.com"
                className="w-full px-4 py-3 bg-white border border-[#D9CFC1] text-sm focus:outline-none focus:border-[#111111]"
              />
            </div>

            <div>
              <label className="text-xs text-[#6B665F] block mb-1.5">Password</label>
              <input
                type="password"
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="At least 6 characters"
                className="w-full px-4 py-3 bg-white border border-[#D9CFC1] text-sm focus:outline-none focus:border-[#111111]"
              />
            </div>

            <div>
              <label className="text-xs text-[#6B665F] block mb-1.5">Confirm Password</label>
              <input
                type="password"
                required
                value={form.confirmPassword}
                onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                placeholder="Repeat password"
                className="w-full px-4 py-3 bg-white border border-[#D9CFC1] text-sm focus:outline-none focus:border-[#111111]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 bg-[#111111] text-[#FAF9F7] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#262626] transition-colors disabled:opacity-60"
            >
              {submitting ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <p className="text-sm text-[#6B665F] text-center">
            Already have an account?{' '}
            <Link
              to="/login"
              className="text-[#111111] font-medium border-b border-[#111111] pb-0.5"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
