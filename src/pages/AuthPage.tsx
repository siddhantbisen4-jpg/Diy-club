
import { useState, type FormEvent } from 'react';
import { ArrowLeft, Sparkles } from 'lucide-react';
import {
  signInStudent,
  signUpStudent,
  signInWithGoogle,
} from '../lib/auth/auth';

interface AuthPageProps {
  onBack: () => void;
}

export function AuthPage({ onBack }: AuthPageProps) {
  const [isSignup, setIsSignup] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [college, setCollege] = useState('GH Raisoni College of Engineering & Management, Pune');
  const [branch, setBranch] = useState('');
  const [academicYear, setAcademicYear] = useState('');
  const [domain, setDomain] = useState('tech');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setMessage('');
    setLoading(true);

    try {
      if (isSignup) {
        const result = await signUpStudent({
          fullName,
          email,
          password,
          phone,
          college,
          branch,
          academicYear,
          domain,
        });

        if (!result.session) {
          setMessage('Account created! Please verify your email before logging in.');
        } else {
          setMessage('Account created successfully!');
        }
      } else {
  await signInStudent(email, password);

  // Redirect to the DIY Club homepage after successful login
  window.location.href = '/';
  return;
}
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : 'Something went wrong.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setMessage('');
    setLoading(true);

    try {
      await signInWithGoogle();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : 'Google login failed.'
      );
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-diyBg text-diyText flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">

        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-2 text-diyMuted hover:text-accentCyan mb-7 text-sm"
        >
          <ArrowLeft size={17} />
          Back to Website
        </button>

        <div className="bg-diyCard border border-diyBorder rounded-2xl p-6 sm:p-8 shadow-2xl">

          <div className="flex items-center gap-3 mb-6">
            <div className="w-11 h-11 rounded-xl bg-accentCyan/15 text-accentCyan flex items-center justify-center">
              <Sparkles size={22} />
            </div>

            <div>
              <h1 className="font-display text-xl font-bold">
                DIY Club GHRCEM
              </h1>
              <p className="text-xs text-diyMuted">
                Student Account Portal
              </p>
            </div>
          </div>

          <h2 className="text-2xl font-bold mb-2">
            {isSignup ? 'Create your account' : 'Welcome back!'}
          </h2>

          <p className="text-sm text-diyMuted mb-6">
            {isSignup
              ? 'Create your student account to access DIY Club features.'
              : 'Login to continue to your student account.'}
          </p>

          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full border border-diyBorder rounded-xl py-3 font-semibold text-sm hover:border-accentCyan transition-colors disabled:opacity-50"
          >
            Continue with Google
          </button>

          <div className="flex items-center gap-3 my-5">
            <div className="h-px bg-diyBorder flex-1" />
            <span className="text-xs text-diyMuted">OR</span>
            <div className="h-px bg-diyBorder flex-1" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">

            {isSignup && (
              <>
                <input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Full name"
                  className="w-full bg-diySlate border border-diyBorder rounded-xl px-4 py-3 text-sm"
                />

                <input
                  required
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone number"
                  className="w-full bg-diySlate border border-diyBorder rounded-xl px-4 py-3 text-sm"
                />

                <input
                  required
                  value={college}
                  onChange={(e) => setCollege(e.target.value)}
                  placeholder="College"
                  className="w-full bg-diySlate border border-diyBorder rounded-xl px-4 py-3 text-sm"
                />

                <input
                  required
                  value={branch}
                  onChange={(e) => setBranch(e.target.value)}
                  placeholder="Branch (e.g. Information Technology)"
                  className="w-full bg-diySlate border border-diyBorder rounded-xl px-4 py-3 text-sm"
                />

                <select
                  required
                  value={academicYear}
                  onChange={(e) => setAcademicYear(e.target.value)}
                  className="w-full bg-diySlate border border-diyBorder rounded-xl px-4 py-3 text-sm"
                >
                  <option value="">Select academic year</option>
                  <option value="First Year">First Year</option>
                  <option value="Second Year">Second Year</option>
                  <option value="Third Year">Third Year</option>
                  <option value="Final Year">Final Year</option>
                </select>

                <select
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                  className="w-full bg-diySlate border border-diyBorder rounded-xl px-4 py-3 text-sm"
                >
                  <option value="tech">Technical</option>
                  <option value="creative">Creative</option>
                  <option value="eco">Eco-Sustainability</option>
                  <option value="events">Events</option>
                </select>
              </>
            )}

            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              className="w-full bg-diySlate border border-diyBorder rounded-xl px-4 py-3 text-sm"
            />

            <input
              required
              type="password"
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password (minimum 6 characters)"
              className="w-full bg-diySlate border border-diyBorder rounded-xl px-4 py-3 text-sm"
            />

            {message && (
              <p role="status" className="text-sm text-accentCyan break-words">
                {message}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-accentCyan text-black rounded-xl py-3 font-bold text-sm hover:bg-cyan-300 transition-colors disabled:opacity-50"
            >
              {loading
                ? 'Please wait...'
                : isSignup
                  ? 'Create Student Account'
                  : 'Login'}
            </button>
          </form>

          <p className="text-center text-sm text-diyMuted mt-6">
            {isSignup ? 'Already have an account?' : "Don't have an account?"}

            <button
              type="button"
              onClick={() => {
                setIsSignup(!isSignup);
                setMessage('');
              }}
              className="text-accentCyan font-semibold ml-2"
            >
              {isSignup ? 'Login' : 'Sign Up'}
            </button>
          </p>

        </div>
      </div>
    </div>
  );
}
