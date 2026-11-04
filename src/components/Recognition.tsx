import React from 'react';
import { Award, ShieldCheck, CheckCircle2, FileText, ExternalLink } from 'lucide-react';

export const Recognition: React.FC = () => {
  return (
    <section className="py-20 bg-[#0e0f13] border-b border-[#1f222b]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#14161e] border border-[#262a37] rounded-2xl p-8 sm:p-10 lg:p-12 relative overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Column: Text & Verification Credentials */}
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#1a1d27] border border-[#2b3040] rounded-md text-xs font-semibold text-neutral-300">
                <ShieldCheck className="w-4 h-4 text-[#ea1d24]" />
                <span>Official Government Recognition</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                MSME Certified • Registered • Verified under Udyam
              </h2>

              <p className="text-sm sm:text-base text-neutral-300 leading-relaxed">
                Xenosis IT Solutions is an officially registered Micro, Small & Medium Enterprise under the Ministry of
                MSME, Government of India. Our verified Udyam Registration validates our corporate compliance, operational
                standing, and legal entity status in India.
              </p>

              <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-neutral-300">
                <div className="flex items-center gap-2 p-2.5 rounded-lg bg-[#191c25] border border-[#242733]">
                  <CheckCircle2 className="w-4 h-4 text-[#ea1d24] shrink-0" />
                  <span>Verified Entity: Xenosis IT Solutions</span>
                </div>
                <div className="flex items-center gap-2 p-2.5 rounded-lg bg-[#191c25] border border-[#242733]">
                  <CheckCircle2 className="w-4 h-4 text-[#ea1d24] shrink-0" />
                  <span>Ministry of MSME, Govt. of India</span>
                </div>
                <div className="flex items-center gap-2 p-2.5 rounded-lg bg-[#191c25] border border-[#242733]">
                  <CheckCircle2 className="w-4 h-4 text-[#ea1d24] shrink-0" />
                  <span>Udyam Registration Portal Verified</span>
                </div>
                <div className="flex items-center gap-2 p-2.5 rounded-lg bg-[#191c25] border border-[#242733]">
                  <CheckCircle2 className="w-4 h-4 text-[#ea1d24] shrink-0" />
                  <span>IT & Software Engineering Class</span>
                </div>
              </div>
            </div>

            {/* Right Column: Certificate Image Placeholder */}
            <div className="lg:col-span-5">
              <div className="relative bg-[#101217] border-2 border-dashed border-[#2f3342] rounded-xl p-6 sm:p-8 text-center flex flex-col items-center justify-center min-h-[260px] group hover:border-[#ea1d24] transition-colors">
                {/* Official seal emblem mark */}
                <div className="w-16 h-16 rounded-full bg-[#1b1e28] border border-[#2d3142] flex items-center justify-center mb-4 text-[#ea1d24] shadow-inner">
                  <Award className="w-8 h-8" />
                </div>

                <div className="text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1">
                  Udyam Registration Certificate
                </div>
                <div className="text-sm font-bold text-white mb-2">
                  Government of India • Ministry of MSME
                </div>
                <p className="text-xs text-neutral-400 max-w-xs mb-4">
                  Official enterprise certificate verifying legal registration and technical services classification.
                </p>

                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#181a22] border border-[#272b38] text-[11px] font-mono text-neutral-300">
                  <FileText className="w-3.5 h-3.5 text-[#ea1d24]" />
                  <span>UDYAM VERIFIED ENTERPRISE</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
