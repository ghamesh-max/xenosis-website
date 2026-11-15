import React, { useState, useEffect } from 'react';
import { Mail, Send, Copy, Check, Clock, MapPin } from 'lucide-react';
import { validateContactForm, generateMailtoUrl, ContactFormData } from '../utils/contact';

interface ContactProps {
  initialProjectType?: string;
}

export const Contact: React.FC<ContactProps> = ({ initialProjectType = '' }) => {
  const [formData, setFormData] = useState<ContactFormData>({
    name: '',
    email: '',
    projectType: initialProjectType || 'AI Web Applications',
    message: '',
  });

  useEffect(() => {
    if (initialProjectType) {
      setFormData((prev) => ({ ...prev, projectType: initialProjectType }));
    }
  }, [initialProjectType]);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const projectOptions = [
    'AI Web Applications',
    'AEO & SEO',
    'Mobile App Development',
    'Agentic AI Development',
    'Development to Deployment',
    // Held for future re-enablement:
    // 'Career Guidance, Workshops, Training & Certifications',
    'Other Technical Inquiry',
  ];

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText('info@xenosis.in');
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = validateContactForm(formData);

    if (!result.isValid) {
      setErrors(result.errors);
      return;
    }

    setErrors({});
    const mailtoUrl = generateMailtoUrl(formData, 'info@xenosis.in');

    // Open mailto link
    window.location.href = mailtoUrl;
    setSubmitted(true);
  };

  return (
    <section id="contact" className="py-24 bg-[#0e0f13] border-b border-[#1f222b]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column: Direct Contact Info & Guarantees */}
          <div className="lg:col-span-5 space-y-6">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#ea1d24]">
              Direct Communication
            </div>

            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white tracking-tight text-balance">
              Let's talk about your project.
            </h2>

            <p className="text-base text-neutral-300 leading-relaxed">
              Every message goes directly to our technical team. We evaluate your scope, verify feasibility, and schedule
              a direct engineering consultation within one business day.
            </p>

            {/* Email Card with Copy button */}
            <div className="p-5 rounded-xl bg-[#14161e] border border-[#232733] space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-neutral-400">Official Inquiries</div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <a
                  href="mailto:info@xenosis.in"
                  className="text-lg sm:text-xl font-bold text-white hover:text-[#ea1d24] transition-colors flex items-center gap-2 focus-visible:rounded"
                >
                  <Mail className="w-5 h-5 text-[#ea1d24]" />
                  <span>info@xenosis.in</span>
                </a>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="px-3 py-1.5 text-xs font-medium bg-[#1a1d27] hover:bg-[#252937] text-neutral-200 border border-[#2c3141] rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
                  aria-label="Copy info@xenosis.in email address"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-400">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-neutral-400" />
                      <span>Copy Email</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Response Time & Location */}
            <div className="space-y-3 text-xs text-neutral-300">
              <div className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-[#ea1d24]" />
                <span>Typical response time: under 24 hours on business days</span>
              </div>
              <div className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-[#ea1d24]" />
                <span>Headquartered in India • Registered under MSME Udyam</span>
              </div>
            </div>
          </div>

          {/* Right Column: Contact & Project Consultation Form */}
          <div className="lg:col-span-7">
            <div className="bg-[#14161e] border border-[#232733] rounded-2xl p-7 sm:p-9 shadow-xl">
              <h3 className="text-xl font-bold text-white mb-2">Send Project Brief</h3>
              <p className="text-xs text-neutral-400 mb-6">
                Fill in your details below. Submitting opens your email client directly addressed to info@xenosis.in.
              </p>

              {submitted && (
                <div className="mb-6 p-4 rounded-lg bg-[#182a20] border border-emerald-600/40 text-xs text-emerald-200 flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold block text-emerald-100">Mail draft launched!</span>
                    If your email client didn't open automatically, please send your notes directly to{' '}
                    <a href="mailto:info@xenosis.in" className="underline font-mono">
                      info@xenosis.in
                    </a>
                    .
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                {/* Name */}
                <div>
                  <label htmlFor="name" className="block text-xs font-semibold text-neutral-300 mb-1.5">
                    Your Name <span className="text-[#ea1d24]">*</span>
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Priya Sharma"
                    className="w-full px-4 py-2.5 rounded-lg bg-[#191c25] border border-[#2b3040] text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-[#ea1d24] transition-colors"
                  />
                  {errors.name && <p className="mt-1 text-xs text-[#ea1d24]">{errors.name}</p>}
                </div>

                {/* Email */}
                <div>
                  <label htmlFor="email" className="block text-xs font-semibold text-neutral-300 mb-1.5">
                    Email Address <span className="text-[#ea1d24]">*</span>
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="e.g. priya@company.com"
                    className="w-full px-4 py-2.5 rounded-lg bg-[#191c25] border border-[#2b3040] text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-[#ea1d24] transition-colors"
                  />
                  {errors.email && <p className="mt-1 text-xs text-[#ea1d24]">{errors.email}</p>}
                </div>

                {/* Project Type */}
                <div>
                  <label htmlFor="projectType" className="block text-xs font-semibold text-neutral-300 mb-1.5">
                    Project or Inquiry Type <span className="text-[#ea1d24]">*</span>
                  </label>
                  <select
                    id="projectType"
                    name="projectType"
                    value={formData.projectType}
                    onChange={(e) => setFormData({ ...formData, projectType: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg bg-[#191c25] border border-[#2b3040] text-sm text-white focus:outline-none focus:border-[#ea1d24] transition-colors cursor-pointer"
                  >
                    {projectOptions.map((opt) => (
                      <option key={opt} value={opt} className="bg-[#191c25] text-white">
                        {opt}
                      </option>
                    ))}
                  </select>
                  {errors.projectType && <p className="mt-1 text-xs text-[#ea1d24]">{errors.projectType}</p>}
                </div>

                {/* Message */}
                <div>
                  <label htmlFor="message" className="block text-xs font-semibold text-neutral-300 mb-1.5">
                    Project Summary / Message <span className="text-[#ea1d24]">*</span>
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    rows={4}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Tell us what you're building, desired timeline, or questions you have."
                    className="w-full px-4 py-2.5 rounded-lg bg-[#191c25] border border-[#2b3040] text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-[#ea1d24] transition-colors resize-y"
                  />
                  {errors.message && <p className="mt-1 text-xs text-[#ea1d24]">{errors.message}</p>}
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  className="w-full py-3.5 px-6 rounded-lg bg-[#ea1d24] hover:bg-[#d0151c] active:bg-[#b31016] text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2 subtle-lift cursor-pointer shadow-sm"
                >
                  <Send className="w-4 h-4" />
                  <span>Send Project Inquiry</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
