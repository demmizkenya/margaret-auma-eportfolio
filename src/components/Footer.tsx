import React from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { Heart, MapPin, Mail, Phone, Lock, ShieldCheck, ArrowUp } from 'lucide-react';

export const Footer: React.FC = () => {
  const { data, setIsAdminModalOpen, isAdminAuthenticated } = usePortfolio();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#2D1522] text-[#FCF9F6] pt-16 pb-12 border-t border-[#6D143D]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Col 1: Brand & Tagline */}
          <div className="md:col-span-5 space-y-4 text-left">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#861B4D] border border-[#F0C9D9]/30 flex items-center justify-center text-[#FCF9F6] font-serif font-bold text-sm shadow-xs">
                MA
              </div>
              <div>
                <h3 className="font-serif font-bold text-white text-lg tracking-tight">
                  {data.profile.name}
                </h3>
                <p className="text-xs text-[#C9A24A] font-bold tracking-wider uppercase">
                  {data.profile.descriptor}
                </p>
              </div>
            </div>

            <p className="text-sm text-[#F8E5EC]/85 leading-relaxed font-serif italic">
              "{data.profile.mainTagline}"
            </p>

            <div className="pt-2 text-xs text-[#F8E5EC]/80 space-y-1.5">
              <p className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#C9A24A] shrink-0" />
                <span>{data.profile.serviceLocation}</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#C9A24A] shrink-0" />
                <a href={`mailto:${data.profile.email}`} className="hover:text-white transition">
                  {data.profile.email}
                </a>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#C9A24A] shrink-0" />
                <a href={`tel:${data.profile.phone}`} className="hover:text-white transition">
                  {data.profile.phone}
                </a>
              </p>
            </div>
          </div>

          {/* Col 2: Navigation Links */}
          <div className="md:col-span-3 space-y-3 text-left">
            <h4 className="text-xs font-bold uppercase tracking-widest text-[#C9A24A]">
              Portfolio Navigation
            </h4>
            <ul className="space-y-2 text-xs text-[#F8E5EC]/80">
              <li>
                <a href="#home" className="hover:text-white transition">
                  Home & Overview
                </a>
              </li>
              <li>
                <a href="#about" className="hover:text-white transition">
                  About Margaret
                </a>
              </li>
              <li>
                <a href="#purposes" className="hover:text-white transition">
                  5 Purpose Pillars
                </a>
              </li>
              <li>
                <a href="#community-service" className="hover:text-white transition">
                  Community Health Service
                </a>
              </li>
              <li>
                <a href="#skills" className="hover:text-white transition">
                  Skills & Competencies
                </a>
              </li>
              <li>
                <a href="#gallery" className="hover:text-white transition">
                  Media & Activity Showcase
                </a>
              </li>
              <li>
                <a href="#contact" className="hover:text-white transition">
                  Contact Channels & Inquiries
                </a>
              </li>
            </ul>
          </div>

          {/* Col 3: Ethical Disclaimer & Admin Portal */}
          <div className="md:col-span-4 space-y-4 text-left">
            <h4 className="text-xs font-bold uppercase tracking-widest text-[#C9A24A]">
              Ethical Practice Notice
            </h4>
            <p className="text-xs text-[#F8E5EC]/80 leading-relaxed bg-white/5 p-4 rounded-2xl border border-white/10">
              <ShieldCheck className="w-4 h-4 text-[#C9A24A] inline mr-1" />
              Margaret Auma engages in verified community health education, hygiene advocacy, patient guidance, and frontline worker support. In emergency situations, please consult certified hospitals and emergency health facilities.
            </p>

            <div className="pt-2 flex items-center justify-between">
              <button
                onClick={() => setIsAdminModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-[#861B4D] hover:bg-[#6D143D] text-white border border-[#F0C9D9]/30 transition"
              >
                <Lock className="w-3.5 h-3.5 text-[#C9A24A]" />
                <span>{isAdminAuthenticated ? 'Admin CMS (Logged In)' : 'Administrator CMS Portal'}</span>
              </button>

              <button
                onClick={scrollToTop}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-[#FCF9F6] transition"
                aria-label="Scroll to top"
              >
                <ArrowUp className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#F8E5EC]/60">
          <p>© {new Date().getFullYear()} Margaret Auma. All Rights Reserved. Community Health Service ePortfolio.</p>
          <p className="text-[11px] text-[#C9A24A]">
            Ebubayi, Wemilabi Ward, Luanda Subcounty, Vihiga County, Kenya
          </p>
        </div>
      </div>
    </footer>
  );
};
