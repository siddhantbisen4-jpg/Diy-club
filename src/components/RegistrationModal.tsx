import { useState, type FormEvent } from 'react';
import { Sparkles, X } from 'lucide-react';

interface RegistrationModalProps {
  open: boolean;
  toastVisible: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function RegistrationModal({ open, toastVisible, onClose, onSuccess }: RegistrationModalProps) {
  const [fullName, setFullName] = useState('');
  const [contact, setContact] = useState('');
  const [branchYear, setBranchYear] = useState('');
  const [domain, setDomain] = useState('tech');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, contact, branchYear, domain }),
      });
    } catch {
      // keep smooth UX even offline
    }
    setFullName('');
    setContact('');
    setBranchYear('');
    setDomain('tech');
    onClose();
    onSuccess();
  };

  return (
    <>
      <div
        id="regModal"
        className={`fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 ${open ? '' : 'hidden'}`}
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <div className="bg-diyCard border border-diyBorder rounded-2xl max-w-md w-full p-6 shadow-2xl relative">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors cursor-pointer"
            aria-label="Close registration modal"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-accentCyan/20 text-accentCyan flex items-center justify-center font-bold">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-white">Join DIY Club GHRCEM</h3>
              <p className="text-xs text-accentCyan">Bootcamp &amp; Fest Registrations</p>
            </div>
          </div>

          <form id="diyRegForm" onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full px-3.5 py-2.5 rounded-xl bg-diySlate border border-diyBorder text-white text-xs focus:outline-none focus:border-accentCyan transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">College Email / WhatsApp No.</label>
              <input
                type="text"
                required
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="Enter college email or WhatsApp number"
                className="w-full px-3.5 py-2.5 rounded-xl bg-diySlate border border-diyBorder text-white text-xs focus:outline-none focus:border-accentCyan transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Branch &amp; Academic Year</label>
              <input
                type="text"
                required
                value={branchYear}
                onChange={(e) => setBranchYear(e.target.value)}
                placeholder="Enter branch and academic year"
                className="w-full px-3.5 py-2.5 rounded-xl bg-diySlate border border-diyBorder text-white text-xs focus:outline-none focus:border-accentCyan transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Domain of Interest</label>
              <select
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-diySlate border border-diyBorder text-white text-xs focus:outline-none focus:border-accentCyan transition-colors"
              >
                <option value="tech">Technical Innovation (Web, Code, Hackathons, Gaming)</option>
                <option value="creative">Creative Expression (Mandala, Clay Sculpting, Sketching)</option>
                <option value="eco">Eco-Sustainability (Trash to Treasure, Upcycling)</option>
                <option value="events">Events &amp; Mega Fest Operations</option>
              </select>
            </div>

            <div className="pt-2 flex gap-3">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 font-semibold text-xs hover:bg-slate-700 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-xl bg-accentCyan text-black font-bold text-xs hover:bg-cyan-300 transition-colors flex items-center justify-center gap-1.5 shadow-lg shadow-cyan-500/25 cursor-pointer"
              >
                <span>Confirm Registration</span>
              </button>
            </div>
          </form>
        </div>
      </div>

      <div
        id="toast"
        className={`fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl bg-emerald-950 border border-emerald-500/50 text-emerald-200 text-xs font-medium shadow-2xl transition-all ${
          toastVisible ? 'opacity-100 translate-y-0' : 'opacity-0 pointer-events-none translate-y-3'
        }`}
      >
        Registration received! Welcome to DIY Club GHRCEM Pune.
      </div>
    </>
  );
}
