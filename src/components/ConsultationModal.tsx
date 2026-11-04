import React, { useState, useEffect } from 'react';
import { X, Send, Check, ShieldCheck, Mail } from 'lucide-react';
import { validateContactForm, generateMailtoUrl, ContactFormData } from '../utils/contact';

interface ConsultationModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultProjectType?: string;
}

export const ConsultationModal: React.FC<ConsultationModalProps> = ({
  isOpen,
  onClose,
  defaultProjectType = 'AI-Based Web Applications',
}) => {
  const [formData, setFormData] = useState<ContactFormData>({
    name: '',
    email: '',
    projectType: defaultProjectType,
    message: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (defaultProjectType) {
      setFormData((prev) => ({ ...prev, projectType: defaultProjectType }));
    }
  }, [defaultProjectType]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = validateContactForm(formData);

    if (!result.isValid) {
      setErrors(result.errors);
      return;
    }

    setErrors({});
    const url = generateMailtoUrl(formData, 'info@xenosis.in');
    window.location.href = url;
    setSubmitted(true);
  };

  const projectOptions = [
    'AI-Based Web Applications',
    'AEO & SEO Optimization',
    'Android & iOS Mobile Apps',
    'Agentic AI Development',
    'Development to Deployment & Store Publishing',
    'Career Guidance, Workshops, Training & Certifications',
    'General Consultation',
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="consultation-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div className="relative w-full max-w-lg bg-[#14161f] border border-[#2b3040] rounded-2xl p-6 sm:p-8 shadow-2xl space-y-5 text-neutral-200">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#ea1d24] mb-1">
              <ShieldCheck className="w-4 h-4" />
              <span>Direct Technical Discovery</span>
            </div>
            <h3 id="consultation-modal-title" className="text-xl font-bold text-white tracking-tight">
              Request a Free Consultation
            </h3>
            <p className="text-xs text-neutral-400 mt-1">
              Connect with an engineer to evaluate requirements, architecture, and timeline.
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-neutral-400 hover:text-white rounded-lg hover:bg-[#1f2330] transition-colors"
            aria-label="Close consultation modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {submitted ? (
          <div className="py-8 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-[#182a20] border border-emerald-500/40 text-emerald-400 mx-auto flex items-center justify-center">
              <Check className="w-6 h-6" />
            </div>
            <h4 className="text-base font-bold text-white">Consultation Request Prepared!</h4>
            <p className="text-xs text-neutral-300 max-w-sm mx-auto leading-relaxed">
              Your email client should have opened with all your project details addressed to{' '}
              <a href="mailto:info@xenosis.in" className="text-[#ea1d24] underline">
                info@xenosis.in
              </a>
              . An engineer will respond within 24 hours.
            </p>
            <button
              onClick={onClose}
              className="mt-2 px-6 py-2.5 text-xs font-semibold bg-[#1a1d27] hover:bg-[#232733] text-white rounded-lg transition-colors border border-[#2c3141]"
            >
              Close Window
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label htmlFor="m-name" className="block text-xs font-semibold text-neutral-300 mb-1">
                Your Name <span className="text-[#ea1d24]">*</span>
              </label>
              <input
                id="m-name"
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Vikram Mehta"
                className="w-full px-3.5 py-2 rounded-lg bg-[#191c25] border border-[#2b3040] text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-[#ea1d24]"
              />
              {errors.name && <p className="text-xs text-[#ea1d24] mt-1">{errors.name}</p>}
            </div>

            <div>
              <label htmlFor="m-email" className="block text-xs font-semibold text-neutral-300 mb-1">
                Work Email <span className="text-[#ea1d24]">*</span>
              </label>
              <input
                id="m-email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="e.g. vikram@company.com"
                className="w-full px-3.5 py-2 rounded-lg bg-[#191c25] border border-[#2b3040] text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-[#ea1d24]"
              />
              {errors.email && <p className="text-xs text-[#ea1d24] mt-1">{errors.email}</p>}
            </div>

            <div>
              <label htmlFor="m-projectType" className="block text-xs font-semibold text-neutral-300 mb-1">
                Primary Interest <span className="text-[#ea1d24]">*</span>
              </label>
              <select
                id="m-projectType"
                value={formData.projectType}
                onChange={(e) => setFormData({ ...formData, projectType: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg bg-[#191c25] border border-[#2b3040] text-sm text-white focus:outline-none focus:border-[#ea1d24]"
              >
                {projectOptions.map((opt) => (
                  <option key={opt} value={opt} className="bg-[#191c25] text-white">
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="m-message" className="block text-xs font-semibold text-neutral-300 mb-1">
                What are you aiming to build or solve? <span className="text-[#ea1d24]">*</span>
              </label>
              <textarea
                id="m-message"
                rows={3}
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                placeholder="Briefly describe your product goals, tech stack preferences, or target launch date."
                className="w-full px-3.5 py-2 rounded-lg bg-[#191c25] border border-[#2b3040] text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-[#ea1d24] resize-y"
              />
              {errors.message && <p className="text-xs text-[#ea1d24] mt-1">{errors.message}</p>}
            </div>

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 text-xs font-semibold text-neutral-400 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 text-xs font-semibold text-white bg-[#ea1d24] hover:bg-[#d0151c] rounded-lg transition-colors flex items-center gap-2 subtle-lift"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Submit Consultation Request</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
