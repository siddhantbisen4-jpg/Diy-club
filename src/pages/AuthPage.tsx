import { useState, type FormEvent } from 'react';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  signInStudent,
  signInWithGoogle,
  signUpStudent,
} from '../lib/auth/auth';
import { isSupabaseConfigured } from '../lib/supabase';
import { ACADEMIC_YEAR_OPTIONS } from '../types/student';

interface AuthPageProps {
  onBack: () => void;
}

export function AuthPage({ onBack }: AuthPageProps) {
  const navigate = useNavigate();
  const { setProfile, authError, clearAuthError } = useAuth();
  const [googleExternalUrl, setGoogleExternalUrl] = useState<string | null>(null);

  const [isSignup, setIsSignup] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [college, setCollege] = useState('GH Raisoni College of Engineering & Management, Pune');
  const [branch, setBranch] = useState('');
  const [academicYear, setAcademicYear] = useState('');
  const [domain, setDomain] = useState('tech');
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setMessage('');
    setIsError(false);
    setGoogleExternalUrl(null);
    clearAuthError();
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
  gender,
});

        if (result.requiresEmailVerification) {
          setMessage('Account created! Please verify your email before logging in.');
          return;
        }

        if (result.profile) {
          setProfile(result.profile);
        }
        navigate('/profile', { state: { isNewAccount: true } });
        return;
      }

      const profile = await signInStudent(email, password);
      setProfile(profile);
      navigate('/profile');
    } catch (error) {
      setIsError(true);
      setMessage(
        error instanceof Error ? error.message : 'Something went wrong.',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setMessage('');
    setIsError(false);
    setGoogleExternalUrl(null);
    clearAuthError();
    setGoogleLoading(true);
    setLoading(true);

    try {
      const result = await signInWithGoogle();
      if (result.externalUrl) {
        setGoogleExternalUrl(result.externalUrl);
        setMessage('Preview mode blocks embedded Google popups. Open Google Sign-In in a new tab below to complete login.');
        setLoading(false);
        setGoogleLoading(false);
      }
    } catch (error) {
      setIsError(true);
      setMessage(
        error instanceof Error ? error.message : 'Google login failed.',
      );
      setLoading(false);
      setGoogleLoading(false);
    }
  };

  const displayedMessage = message || authError || '';
  const displayedIsError = message ? isError : Boolean(authError);

  return (
    <div className="min-h-screen bg-diyBg text-diyText flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-2 text-diyMuted hover:text-accentCyan mb-7 text-sm cursor-pointer"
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
              <h1 className="font-display text-xl font-bold text-white">
                DIY Club GHRCEM
              </h1>
              <p className="text-xs text-diyMuted">
                Student Account Portal
              </p>
            </div>
          </div>

          <h2 className="text-2xl font-bold mb-2 text-white">
            {isSignup ? 'Create your account' : 'Welcome back!'}
          </h2>

          <p className="text-sm text-diyMuted mb-6">
            {isSignup
              ? 'Your DIY Club student profile is generated automatically from these details.'
              : 'Login to open your student profile and club features.'}
          </p>

          {isSupabaseConfigured && (
            <>
              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={loading}
                className="w-full border border-diyBorder rounded-xl py-3 font-semibold text-sm text-white hover:border-accentCyan transition-colors disabled:opacity-50 cursor-pointer"
              >
                {googleLoading ? 'Connecting to Google...' : 'Continue with Google'}
              </button>

              {googleExternalUrl && (
                <a
                  href={googleExternalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 block w-full text-center rounded-xl bg-accentCyan text-black py-2.5 font-bold text-xs hover:bg-cyan-300 transition-colors"
                >
                  Open Google Sign-In in New Tab
                </a>
              )}

              <div className="flex items-center gap-3 my-5">
                <div className="h-px bg-diyBorder flex-1" />
                <span className="text-xs text-diyMuted">OR</span>
                <div className="h-px bg-diyBorder flex-1" />
              </div>
            </>
          )}

          <form onSubmit={handleSubmit} className="space-y-3">
            {isSignup && (
              <>
                <input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Full name"
                  className="w-full bg-diySlate border border-diyBorder rounded-xl px-4 py-3 text-sm text-white placeholder:text-slate-400"
                />

                <input
                  required
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone number"
                  className="w-full bg-diySlate border border-diyBorder rounded-xl px-4 py-3 text-sm text-white placeholder:text-slate-400"
                />

                <input
                  required
                  value={college}
                  onChange={(e) => setCollege(e.target.value)}
                  placeholder="College"
                  className="w-full bg-diySlate border border-diyBorder rounded-xl px-4 py-3 text-sm text-white placeholder:text-slate-400"
                />

                <input
                  required
                  value={branch}
                  onChange={(e) => setBranch(e.target.value)}
                  placeholder="Branch (e.g. Information Technology)"
                  className="w-full bg-diySlate border border-diyBorder rounded-xl px-4 py-3 text-sm text-white placeholder:text-slate-400"
                />

                <select
                  required
                  value={academicYear}
                  onChange={(e) => setAcademicYear(e.target.value)}
                  className="w-full bg-diySlate border border-diyBorder rounded-xl px-4 py-3 text-sm text-white"
                >
                  <option value="">Select academic year</option>
                  {ACADEMIC_YEAR_OPTIONS.map((yr) => (
                    <option key={yr} value={yr}>
                      {yr}
                    </option>
                  ))}
                </select>

                <select
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                  className="w-full bg-diySlate border border-diyBorder rounded-xl px-4 py-3 text-sm text-white"
                >
                  <option value="tech">Technical</option>
                  <option value="creative">Creative</option>
                  <option value="eco">Eco-Sustainability</option>
                  <option value="events">Events</option>
                </select>
                <div className="space-y-2">
  <label className="block text-sm font-semibold text-white">
    Choose Your Character
  </label>

  <div className="grid grid-cols-2 gap-3">
    <button
      type="button"
      onClick={() => setGender('male')}
      className={`rounded-xl border p-4 text-sm font-semibold transition-all ${
        gender === 'male'
          ? 'border-accentCyan bg-accentCyan/10 text-accentCyan'
          : 'border-diyBorder bg-diySlate text-slate-300'
      }`}
    >
      Male Character
      {gender === 'male' && (
        <span className="block text-xs mt-1">Selected</span>
      )}
    </button>

    <button
      type="button"
      onClick={() => setGender('female')}
      className={`rounded-xl border p-4 text-sm font-semibold transition-all ${
        gender === 'female'
          ? 'border-accentCyan bg-accentCyan/10 text-accentCyan'
          : 'border-diyBorder bg-diySlate text-slate-300'
      }`}
    >
      Female Character
      {gender === 'female' && (
        <span className="block text-xs mt-1">Selected</span>
      )}
    </button>
  </div>
</div>
              </>
            )}

            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              className="w-full bg-diySlate border border-diyBorder rounded-xl px-4 py-3 text-sm text-white placeholder:text-slate-400"
            />

            <input
              required
              type="password"
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password (minimum 6 characters)"
              className="w-full bg-diySlate border border-diyBorder rounded-xl px-4 py-3 text-sm text-white placeholder:text-slate-400"
            />

            {displayedMessage && (
              <p
                role="status"
                className={`text-sm break-words ${displayedIsError ? 'text-rose-400' : 'text-accentCyan'}`}
              >
                {displayedMessage}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-accentCyan text-black rounded-xl py-3 font-bold text-sm hover:bg-cyan-300 transition-colors disabled:opacity-50 cursor-pointer"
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
                setIsError(false);
              }}
              className="text-accentCyan font-semibold ml-2 cursor-pointer"
            >
              {isSignup ? 'Login' : 'Sign Up'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
