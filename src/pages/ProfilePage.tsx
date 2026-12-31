import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Building2,
  CalendarDays,
  CheckCircle2,
  Compass,
  Edit3,
  GraduationCap,
  IdCard,
  Loader2,
  LogOut,
  Mail,
  Moon,
  Phone,
  Save,
  Sparkles,
  Sun,
  UserRound,
  X,
} from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ThemeBackdrop } from '../components/ThemeBackdrop';
import { useAuth } from '../context/AuthContext';
import { signOutStudent, updateStudentProfile } from '../lib/auth/auth';
import {
  ACADEMIC_YEAR_OPTIONS,
  getStudentInitials,
  STUDENT_DOMAIN_LABELS,
  type StudentDomain,
} from '../types/student';


import AvatarViewer from '../components/avatar/AvatarViewer';
import AvatarDressingRoom from '../components/avatar/AvatarDressingRoom';
interface ProfilePageProps {
  isLight: boolean;
  onToggleTheme: () => void;
}

export function ProfilePage({ isLight, onToggleTheme }: ProfilePageProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { profile, loading, authError, setProfile, refreshProfile } = useAuth();

  const isNewAccount = Boolean(
    (location.state as { isNewAccount?: boolean } | null)?.isNewAccount,
  );
const [avatarGender, setAvatarGender] = useState<'male' | 'female'>('male');
const [isAvatarStudioOpen, setIsAvatarStudioOpen] = useState(false);

useEffect(() => {
  if (profile) {
    setAvatarGender(profile.gender);
  }
}, [profile]);
  const [showWelcome, setShowWelcome] = useState(isNewAccount);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [college, setCollege] = useState('');
  const [branch, setBranch] = useState('');
  const [academicYear, setAcademicYear] = useState('');
  const [domain, setDomain] = useState<StudentDomain>('tech');
  const [bio, setBio] = useState('');

  // Always fetch the latest profile after auth initialization completes.
  useEffect(() => {
    if (loading) return;
    void refreshProfile();
  }, [loading, refreshProfile]);

  useEffect(() => {
    if (!profile) return;
    setFullName(profile.fullName);
    setPhone(profile.phone);
    setCollege(profile.college);
    setBranch(profile.branch);
    setAcademicYear(profile.academicYear);
    setDomain(profile.domain);
    setBio(profile.bio || '');
  }, [profile]);

  // Shared theme-aware classes matching the DIY Club dark & vintage light backdrops.
  const cardCls = isLight
    ? 'bg-white/85 backdrop-blur-xl border border-amber-900/15 shadow-xl shadow-amber-900/10'
    : 'bg-diyCard/85 backdrop-blur-xl border border-diyBorder shadow-2xl';
  const tileCls = isLight
    ? 'bg-amber-50/80 border border-amber-900/12'
    : 'bg-diySlate/80 border border-diyBorder/80';
  const headingCls = isLight ? 'text-[#14142b]' : 'text-white';
  const mutedCls = isLight ? 'text-[#4e536b]' : 'text-slate-400';
  const labelCls = isLight ? 'text-[#31364c]' : 'text-slate-300';
  const valueCls = isLight ? 'text-[#14142b]' : 'text-white';
  const cyanTextCls = isLight ? 'text-[#0e7490]' : 'text-accentCyan';
  const goldTextCls = isLight ? 'text-[#b45309]' : 'text-accentGold';
  const primaryBtnCls = isLight
    ? 'bg-cyan-600 text-[#ffffff] hover:bg-cyan-700 shadow-lg shadow-cyan-700/20'
    : 'bg-accentCyan text-black hover:bg-cyan-300 shadow-lg shadow-cyan-500/20';
  const secondaryBtnCls = isLight
    ? 'bg-white/90 border border-amber-900/15 text-[#1f2438] hover:border-amber-500 hover:text-[#14142b] shadow-sm'
    : 'bg-diyCard/90 border border-diyBorder text-slate-200 hover:border-accentCyan hover:text-white';
  const inputCls = isLight
    ? 'w-full rounded-xl bg-white border border-amber-900/20 px-4 py-3 text-sm text-[#14142b] placeholder:text-[#6a6e86] focus:outline-none focus:border-cyan-600'
    : 'w-full rounded-xl bg-diySlate border border-diyBorder px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-accentCyan';
  const readOnlyInputCls = isLight
    ? 'w-full rounded-xl bg-amber-100/60 border border-amber-900/15 px-4 py-3 text-sm text-[#565a72] cursor-not-allowed'
    : 'w-full rounded-xl bg-diySlate/50 border border-diyBorder/60 px-4 py-3 text-sm text-slate-400 cursor-not-allowed';

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMessage('');
    setErrorMessage('');

    try {
      const updated = await updateStudentProfile({
        fullName,
        phone,
        college,
        branch,
        academicYear,
        domain,
        bio,
      });
      setProfile(updated);
      setEditing(false);
      setStatusMessage('Profile updated successfully.');
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Unable to save profile changes.',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleCancelEdit = () => {
    if (profile) {
      setFullName(profile.fullName);
      setPhone(profile.phone);
      setCollege(profile.college);
      setBranch(profile.branch);
      setAcademicYear(profile.academicYear);
      setDomain(profile.domain);
      setBio(profile.bio || '');
    }
    setErrorMessage('');
    setEditing(false);
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    setErrorMessage('');
    try {
      await signOutStudent();
      setProfile(null);
      navigate('/', { replace: true });
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Unable to log out. Please try again.',
      );
      setLoggingOut(false);
    }
  };

  if (loading) {
    return (
      <div className="relative min-h-screen flex flex-col items-center justify-center gap-3 px-4">
        <ThemeBackdrop />
        <div className="relative z-10 flex flex-col items-center gap-3">
          <Loader2 className={`w-7 h-7 animate-spin ${cyanTextCls}`} />
          <p className={`text-sm font-medium ${labelCls}`}>Loading your student profile…</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="relative min-h-screen flex items-center justify-center px-4 py-12">
        <ThemeBackdrop />
        <div className={`relative z-10 w-full max-w-md rounded-3xl p-8 text-center ${cardCls}`}>
          <div
            className={`mx-auto mb-5 w-14 h-14 rounded-2xl flex items-center justify-center ${
              isLight ? 'bg-cyan-600/15 text-cyan-700' : 'bg-accentCyan/15 text-accentCyan'
            }`}
          >
            <UserRound className="w-7 h-7" />
          </div>
          <h1 className={`font-display text-2xl font-black ${headingCls}`}>
            Student Profile
          </h1>
          <p className={`mt-2 text-sm leading-relaxed ${mutedCls}`}>
            Sign in or create a student account to view and manage your DIY Club GHRCEM profile automatically.
          </p>
          {authError && (
            <p
              role="alert"
              className={`mt-4 rounded-xl border px-3 py-2.5 text-xs text-left break-words ${
                isLight
                  ? 'border-rose-400/50 bg-rose-50 text-rose-800'
                  : 'border-rose-400/40 bg-rose-950/60 text-rose-200'
              }`}
            >
              {authError}
            </p>
          )}
          <div className="mt-6 flex flex-col gap-3">
            <button
              type="button"
              onClick={() => navigate('/login')}
              className={`w-full py-3 rounded-xl font-bold text-sm transition-colors cursor-pointer ${primaryBtnCls}`}
            >
              Sign In / Create Account
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className={`w-full py-3 rounded-xl font-semibold text-sm transition-colors cursor-pointer ${secondaryBtnCls}`}
            >
              Back to Website
            </button>
          </div>
        </div>
      </div>
    );
  }

  const initials = getStudentInitials(profile.fullName, profile.email);
  const joinedLabel = (() => {
    const parsed = new Date(profile.createdAt);
    return Number.isNaN(parsed.getTime())
      ? 'DIY Club Member'
      : parsed.toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        });
  })();

  const completedFields = [
    profile.fullName,
    profile.email,
    profile.phone,
    profile.college,
    profile.branch,
    profile.academicYear,
    profile.domain,
    profile.bio,
  ].filter((value) => Boolean(value && value.trim())).length;
  const completionPct = Math.round((completedFields / 8) * 100);

  return (
    <div className="relative min-h-screen px-4 py-6 sm:py-10">
      <ThemeBackdrop />

      <div className="relative z-10 max-w-4xl mx-auto space-y-5 sm:space-y-6">
        {/* Top Action Bar (organized cleanly on mobile) */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={() => navigate('/')}
            className={`inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${secondaryBtnCls}`}
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span>Back to Website</span>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              role="switch"
              aria-checked={isLight}
              aria-label={isLight ? 'Switch to dark mode' : 'Switch to light mode'}
              title={isLight ? 'Switch to dark mode' : 'Switch to light mode'}
              onClick={onToggleTheme}
              className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${secondaryBtnCls}`}
            >
              {isLight ? (
                <Sun className="w-4 h-4 text-amber-600" />
              ) : (
                <Moon className="w-4 h-4 text-accentCyan" />
              )}
            </button>

            <button
              type="button"
              onClick={() => void handleLogout()}
              disabled={loggingOut}
              className={`inline-flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-4 py-2 rounded-xl border text-xs sm:text-sm font-semibold transition-colors disabled:opacity-50 cursor-pointer ${
                isLight
                  ? 'bg-red-50/90 border-red-300 text-red-700 hover:bg-red-600 hover:text-[#ffffff]'
                  : 'bg-red-500/15 border-red-500/40 text-red-300 hover:bg-red-500 hover:text-white'
              }`}
            >
              <LogOut className="w-4 h-4 shrink-0" />
              <span>{loggingOut ? 'Logging out…' : 'Logout'}</span>
            </button>
          </div>
        </div>

        {/* Auto-created Profile Welcome Banner */}
        {showWelcome && (
          <div
            className={`rounded-2xl border p-4 sm:p-5 flex items-start gap-3 shadow-lg backdrop-blur-md ${
              isLight
                ? 'border-emerald-500/40 bg-emerald-50/90 text-emerald-900'
                : 'border-emerald-400/40 bg-emerald-950/70 text-emerald-100'
            }`}
          >
            <CheckCircle2
              className={`w-5 h-5 shrink-0 mt-0.5 ${
                isLight ? 'text-emerald-600' : 'text-emerald-400'
              }`}
            />
            <div className="min-w-0 flex-1">
              <p className={`text-sm font-bold ${isLight ? 'text-emerald-900' : 'text-emerald-200'}`}>
                Welcome to DIY Club GHRCEM, {profile.fullName || 'Member'}!
              </p>
              <p className={`text-xs mt-1 ${isLight ? 'text-emerald-800/90' : 'text-emerald-100/80'}`}>
                Your student profile has been created automatically from your registration details.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowWelcome(false)}
              className={`transition-colors cursor-pointer ${
                isLight
                  ? 'text-emerald-700 hover:text-emerald-950'
                  : 'text-emerald-300/80 hover:text-white'
              }`}
              aria-label="Dismiss welcome message"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Profile Hero Card */}
        <section className={`rounded-3xl p-5 sm:p-8 ${cardCls}`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 sm:gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5 min-w-0">
              <div
                className={`w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-gradient-to-br from-accentCyan via-sky-500 to-accentViolet font-display text-2xl sm:text-3xl font-black flex items-center justify-center shrink-0 shadow-lg border ${
                  isLight
                    ? 'text-[#ffffff] border-white/60 shadow-cyan-700/20'
                    : 'text-slate-950 border-white/20 shadow-cyan-500/20'
                }`}
              >
                {initials}
              </div>

              <div className="min-w-0">
                <p className={`text-[11px] font-bold tracking-[0.22em] uppercase ${cyanTextCls}`}>
                  DIY Club Student Member
                </p>
                <h1 className={`mt-1 font-display text-2xl sm:text-3xl font-black break-words ${headingCls}`}>
                  {profile.fullName || 'Student Member'}
                </h1>
                <div className={`mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs ${labelCls}`}>
                  <span className={`inline-flex items-center gap-1.5 font-mono font-semibold ${goldTextCls}`}>
                    <IdCard className="w-3.5 h-3.5 shrink-0" />
                    {profile.memberId}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Compass className={`w-3.5 h-3.5 shrink-0 ${cyanTextCls}`} />
                    {STUDENT_DOMAIN_LABELS[profile.domain]} Domain
                  </span>
                  <span className={`inline-flex items-center gap-1.5 ${mutedCls}`}>
                    <CalendarDays className="w-3.5 h-3.5 shrink-0" />
                    Joined {joinedLabel}
                  </span>
                </div>
              </div>
            </div>

            {!editing && (
              <button
                type="button"
                onClick={() => {
                  setStatusMessage('');
                  setErrorMessage('');
                  setEditing(true);
                }}
                className={`self-start sm:self-center inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs transition-colors shrink-0 cursor-pointer ${primaryBtnCls}`}
              >
                <Edit3 className="w-4 h-4" />
                <span>Edit Profile</span>
              </button>
            )}
          </div>

          {/* Profile Completion Bar */}
          <div className={`mt-6 pt-5 border-t ${isLight ? 'border-amber-900/12' : 'border-diyBorder/80'}`}>
            <div className="flex items-center justify-between text-xs mb-2">
              <span className={`font-semibold ${labelCls}`}>Profile Completeness</span>
              <span className={`font-bold ${cyanTextCls}`}>{completionPct}%</span>
            </div>
            <div
              className={`h-2 w-full rounded-full overflow-hidden border ${
                isLight
                  ? 'bg-amber-100/80 border-amber-900/10'
                  : 'bg-diySlate border-diyBorder/60'
              }`}
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-emerald-500 transition-all duration-500"
                style={{ width: `${completionPct}%` }}
              />
            </div>
          </div>
               </section>

        {/* Student Avatar Preview */}
        {/* Student Avatar Preview */}

<section className={`rounded-3xl p-5 sm:p-8 ${cardCls}`}>
  {isAvatarStudioOpen ? (
    <>
      <div className="mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className={`font-display text-xl font-bold ${headingCls}`}>
            My Avatar Dressing Room
          </h2>

          <p className={`text-xs mt-1 ${mutedCls}`}>
            Welcome to your personal 3D customization studio.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsAvatarStudioOpen(false)}
          className={`px-5 py-3 rounded-xl text-sm font-bold ${primaryBtnCls}`}
        >
          Back to Profile
        </button>
      </div>

      <AvatarDressingRoom gender={profile.gender} />
    </>
  ) : (
    <>
      <div className="mb-5">
        <h2 className={`font-display text-xl font-bold ${headingCls}`}>
          My 3D Avatar
        </h2>

        <p className={`text-xs mt-1 ${mutedCls}`}>
          Your personalized DIY Club character.
        </p>
      </div>

      <div className={`rounded-2xl overflow-hidden ${tileCls}`}>
        <AvatarViewer gender={profile.gender} />
      </div>

      <div className="mt-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <p className={`text-sm font-semibold ${headingCls}`}>
            {profile.gender === 'male' ? 'Male Character' : 'Female Character'}
          </p>

          <p className={`text-xs mt-1 ${mutedCls}`}>
            Selected during student registration.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsAvatarStudioOpen(true)}
          className={`px-6 py-3 rounded-xl text-sm font-bold ${primaryBtnCls}`}
        >
          Customize My Avatar
        </button>
      </div>
    </>
  )}
</section>

        {/* Feedback Messages */}
        {statusMessage && (
          <p
            role="status"
            className={`rounded-xl border px-4 py-3 text-sm flex items-center gap-2 backdrop-blur-md ${
              isLight
                ? 'border-emerald-500/40 bg-emerald-50/90 text-emerald-900'
                : 'border-emerald-400/40 bg-emerald-950/70 text-emerald-200'
            }`}
          >
            <CheckCircle2
              className={`w-4 h-4 shrink-0 ${
                isLight ? 'text-emerald-600' : 'text-emerald-400'
              }`}
            />
            <span>{statusMessage}</span>
          </p>
        )}
        {errorMessage && (
          <p
            role="alert"
            className={`rounded-xl border px-4 py-3 text-sm backdrop-blur-md ${
              isLight
                ? 'border-rose-400/50 bg-rose-50/90 text-rose-800'
                : 'border-rose-400/40 bg-rose-950/70 text-rose-200'
            }`}
          >
            {errorMessage}
          </p>
        )}

        {/* Details View OR Edit Form */}
        <section className={`rounded-3xl p-5 sm:p-8 ${cardCls}`}>
          <div className="flex items-center justify-between gap-3 mb-6">
            <div>
              <h2 className={`font-display text-xl font-bold ${headingCls}`}>
                {editing ? 'Edit Student Details' : 'Student Details'}
              </h2>
              <p className={`text-xs mt-1 ${mutedCls}`}>
                {editing
                  ? 'Update your profile information and save changes below.'
                  : 'Automatically fetched from your DIY Club student account.'}
              </p>
            </div>
            <Sparkles className={`w-5 h-5 shrink-0 ${goldTextCls}`} />
          </div>

          {editing ? (
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={`block text-xs font-semibold mb-1.5 ${labelCls}`}>
                    Full Name
                  </label>
                  <input
                    required
                    maxLength={100}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className={`block text-xs font-semibold mb-1.5 ${labelCls}`}>
                    Phone Number
                  </label>
                  <input
                    required
                    type="tel"
                    maxLength={30}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className={inputCls}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className={`block text-xs font-semibold mb-1.5 ${labelCls}`}>
                    College / Institute
                  </label>
                  <input
                    required
                    maxLength={160}
                    value={college}
                    onChange={(e) => setCollege(e.target.value)}
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className={`block text-xs font-semibold mb-1.5 ${labelCls}`}>
                    Branch / Department
                  </label>
                  <input
                    required
                    maxLength={100}
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className={`block text-xs font-semibold mb-1.5 ${labelCls}`}>
                    Academic Year
                  </label>
                  <select
                    required
                    value={academicYear}
                    onChange={(e) => setAcademicYear(e.target.value)}
                    className={inputCls}
                  >
                    <option value="">Select academic year</option>
                    {ACADEMIC_YEAR_OPTIONS.map((yr) => (
                      <option key={yr} value={yr}>
                        {yr}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={`block text-xs font-semibold mb-1.5 ${labelCls}`}>
                    Preferred Domain
                  </label>
                  <select
                    value={domain}
                    onChange={(e) => setDomain(e.target.value as StudentDomain)}
                    className={inputCls}
                  >
                    {(Object.keys(STUDENT_DOMAIN_LABELS) as StudentDomain[]).map((key) => (
                      <option key={key} value={key}>
                        {STUDENT_DOMAIN_LABELS[key]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={`block text-xs font-semibold mb-1.5 ${labelCls}`}>
                    Email Address (read-only)
                  </label>
                  <input disabled value={profile.email} className={readOnlyInputCls} />
                </div>

                <div className="sm:col-span-2">
                  <label className={`block text-xs font-semibold mb-1.5 ${labelCls}`}>
                    Short Bio (optional)
                  </label>
                  <textarea
                    rows={3}
                    maxLength={400}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Share your skills, interests, or what you'd love to build at DIY Club…"
                    className={inputCls}
                  />
                </div>
              </div>

              <div className="pt-2 flex flex-wrap justify-end gap-3">
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  disabled={saving}
                  className={`px-5 py-2.5 rounded-xl font-semibold text-xs transition-colors cursor-pointer disabled:opacity-50 ${
                    isLight
                      ? 'bg-slate-200 border border-slate-300 text-[#1f2438] hover:bg-slate-300'
                      : 'bg-slate-800 border border-diyBorder text-slate-200 hover:bg-slate-700'
                  }`}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs transition-colors cursor-pointer disabled:opacity-50 ${primaryBtnCls}`}
                >
                  <Save className="w-4 h-4" />
                  <span>{saving ? 'Saving…' : 'Save Changes'}</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
              <div className={`rounded-2xl p-4 ${tileCls}`}>
                <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider ${mutedCls}`}>
                  <Mail className={`w-3.5 h-3.5 ${cyanTextCls}`} />
                  Email Address
                </span>
                <p className={`mt-1.5 text-sm font-semibold break-all ${valueCls}`}>
                  {profile.email || 'Not provided'}
                </p>
              </div>

              <div className={`rounded-2xl p-4 ${tileCls}`}>
                <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider ${mutedCls}`}>
                  <Phone className={`w-3.5 h-3.5 ${cyanTextCls}`} />
                  Phone Number
                </span>
                <p className={`mt-1.5 text-sm font-semibold ${valueCls}`}>
                  {profile.phone || 'Not provided'}
                </p>
              </div>

              <div className={`sm:col-span-2 rounded-2xl p-4 ${tileCls}`}>
                <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider ${mutedCls}`}>
                  <Building2 className={`w-3.5 h-3.5 ${goldTextCls}`} />
                  College / Institute
                </span>
                <p className={`mt-1.5 text-sm font-semibold ${valueCls}`}>
                  {profile.college || 'Not provided'}
                </p>
              </div>

              <div className={`rounded-2xl p-4 ${tileCls}`}>
                <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider ${mutedCls}`}>
                  <GraduationCap className={`w-3.5 h-3.5 ${cyanTextCls}`} />
                  Branch &amp; Department
                </span>
                <p className={`mt-1.5 text-sm font-semibold ${valueCls}`}>
                  {profile.branch || 'Not provided'}
                </p>
              </div>

              <div className={`rounded-2xl p-4 ${tileCls}`}>
                <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider ${mutedCls}`}>
                  <CalendarDays className={`w-3.5 h-3.5 ${goldTextCls}`} />
                  Academic Year
                </span>
                <p className={`mt-1.5 text-sm font-semibold ${valueCls}`}>
                  {profile.academicYear || 'Not provided'}
                </p>
              </div>

              <div className={`rounded-2xl p-4 ${tileCls}`}>
                <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider ${mutedCls}`}>
                  <Compass className={`w-3.5 h-3.5 ${cyanTextCls}`} />
                  Club Domain
                </span>
                <p className={`mt-1.5 text-sm font-semibold ${valueCls}`}>
                  {STUDENT_DOMAIN_LABELS[profile.domain]}
                </p>
              </div>

              <div className={`rounded-2xl p-4 ${tileCls}`}>
                <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider ${mutedCls}`}>
                  <IdCard className={`w-3.5 h-3.5 ${goldTextCls}`} />
                  Member ID
                </span>
                <p className={`mt-1.5 text-sm font-mono font-bold ${goldTextCls}`}>
                  {profile.memberId}
                </p>
              </div>

              <div className={`sm:col-span-2 rounded-2xl p-4 ${tileCls}`}>
                <span className={`text-[11px] font-bold uppercase tracking-wider ${mutedCls}`}>
                  About / Bio
                </span>
                <p className={`mt-1.5 text-sm leading-relaxed ${isLight ? 'text-slate-700' : 'text-slate-200'}`}>
                  {profile.bio ||
                    'No bio added yet. Click "Edit Profile" to share your skills and interests.'}
                </p>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
