import React, { useState } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { Mail, Phone, MapPin, Send, CheckCircle2, AlertCircle, Sparkles, ShieldCheck, Heart } from 'lucide-react';
import confetti from 'canvas-confetti';

export const ContactSection: React.FC = () => {
  const { data, submitInquiry } = usePortfolio();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!formData.fullName.trim()) {
      setErrorMessage('Please provide your full name.');
      return;
    }
    if (!formData.email.trim() || !formData.email.includes('@')) {
      setErrorMessage('Please provide a valid email address.');
      return;
    }
    if (!formData.message.trim()) {
      setErrorMessage('Please enter your message or inquiry.');
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await submitInquiry({
        fullName: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        subject: formData.subject || 'Community Health Inquiry',
        message: formData.message
      });

      if (res.success) {
        setSubmittedSuccess(true);
        try {
          confetti({
            particleCount: 70,
            spread: 60,
            origin: { y: 0.8 }
          });
        } catch {
          // ignore
        }
        setFormData({
          fullName: '',
          email: '',
          phone: '',
          subject: '',
          message: ''
        });
      } else {
        setErrorMessage('Could not send message. Please try again.');
      }
    } catch {
      setErrorMessage('An unexpected error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-24 bg-white border-b border-[#F0C9D9]/80 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-3xl mb-16 space-y-3 text-left">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#F8E5EC] text-[#861B4D] border border-[#F0C9D9] text-xs font-bold uppercase tracking-wider">
            <Mail className="w-3.5 h-3.5 text-[#C9A24A]" />
            <span>Direct Channels & Form</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#2D1522] tracking-tight">
            Connect with Margaret Auma
          </h2>
          <p className="text-base sm:text-lg text-[#4A2E3D] leading-relaxed font-normal">
            For community health dialogues, education sessions, public health collaborations, or general inquiries.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start text-left">
          {/* Left Column: Direct Contact Details & Exact Location Card in Deep Burgundy */}
          <div className="lg:col-span-5 space-y-6">
            {/* Main Info Card */}
            <div className="bg-[#861B4D] text-[#FCF9F6] rounded-3xl p-6 sm:p-8 shadow-xl shadow-[#861B4D]/20 space-y-6 border border-[#6D143D]">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-7 h-7 rounded-full bg-white/10 text-[#C9A24A] font-serif font-bold text-xs flex items-center justify-center border border-white/20">
                    MA
                  </div>
                  <span className="text-xs font-bold uppercase tracking-widest text-[#C9A24A]">
                    {data.profile.descriptor}
                  </span>
                </div>
                <h3 className="text-2xl font-serif font-bold text-white">
                  {data.profile.name}
                </h3>
                <p className="text-xs text-[#F8E5EC]/90 mt-1 italic font-serif">
                  "{data.profile.mainTagline}"
                </p>
              </div>

              {/* Direct Clickable Contact List */}
              <div className="space-y-3.5 pt-2 border-t border-[#F8E5EC]/20">
                {/* Email (Clickable mailto) */}
                <a
                  href={`mailto:${data.profile.email}`}
                  className="group flex items-start gap-3.5 p-3.5 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/10 hover:border-white/25 transition"
                >
                  <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center text-[#C9A24A] shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold text-[#C9A24A] uppercase tracking-wider">
                      Official Email Address
                    </span>
                    <span className="block text-sm font-bold text-white group-hover:text-[#F8E5EC] transition break-all">
                      {data.profile.email}
                    </span>
                    <span className="text-[11px] text-[#F8E5EC]/70 mt-0.5 block">
                      Click to open email application
                    </span>
                  </div>
                </a>

                {/* Phone (Clickable tel) */}
                <a
                  href={`tel:${data.profile.phone}`}
                  className="group flex items-start gap-3.5 p-3.5 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/10 hover:border-white/25 transition"
                >
                  <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center text-[#C9A24A] shrink-0">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold text-[#C9A24A] uppercase tracking-wider">
                      Phone Number
                    </span>
                    <span className="block text-base font-bold text-white group-hover:text-[#F8E5EC] transition">
                      {data.profile.phone}
                    </span>
                    <span className="text-[11px] text-[#F8E5EC]/70 mt-0.5 block">
                      Click to call on mobile devices
                    </span>
                  </div>
                </a>

                {/* Exact Service Location */}
                <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-white/5 border border-white/10">
                  <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center text-[#C9A24A] shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold text-[#C9A24A] uppercase tracking-wider">
                      Service Location
                    </span>
                    <span className="block text-xs sm:text-sm font-bold text-[#FCF9F6] leading-snug">
                      {data.profile.serviceLocation}
                    </span>
                    <span className="text-[11px] text-[#F8E5EC]/70 mt-1 block">
                      Ebubayi, Wemilabi Ward, Luanda Subcounty, Vihiga County, Kenya
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Ethical Response Promise */}
            <div className="bg-[#FCF9F6] border border-[#F0C9D9] rounded-3xl p-5 text-xs text-[#4A2E3D] space-y-2">
              <div className="flex items-center gap-2 font-bold text-[#861B4D]">
                <ShieldCheck className="w-4 h-4 text-[#C9A24A]" />
                <span>Responsive & Confidential Communication</span>
              </div>
              <p className="leading-relaxed">
                All inquiries submitted through this portal are securely stored in the real-time database and reviewed in the Administrator CMS.
              </p>
            </div>
          </div>

          {/* Right Column: Inquiry Submission Form */}
          <div className="lg:col-span-7 bg-[#FCF9F6] border border-[#F0C9D9] rounded-3xl p-6 sm:p-10 shadow-xs">
            <div className="mb-6 space-y-1">
              <h3 className="text-xl sm:text-2xl font-serif font-bold text-[#2D1522]">
                Send an Inquiry or Message
              </h3>
              <p className="text-xs sm:text-sm text-[#4A2E3D]">
                Fill out the form below. Inquiries are stored persistently and routed to Margaret's administrative dashboard.
              </p>
            </div>

            {submittedSuccess ? (
              <div className="bg-[#F8E5EC] border border-[#F0C9D9] text-[#861B4D] rounded-2xl p-6 text-center space-y-4 animate-in fade-in duration-300">
                <div className="w-12 h-12 rounded-full bg-[#861B4D] text-[#FCF9F6] flex items-center justify-center mx-auto shadow-sm">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-serif font-bold text-lg text-[#2D1522]">
                    Message Sent Successfully!
                  </h4>
                  <p className="text-xs sm:text-sm text-[#4A2E3D] leading-relaxed max-w-md mx-auto">
                    Thank you for reaching out. Your inquiry has been saved persistently and Margaret will review it shortly.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSubmittedSuccess(false)}
                  className="px-5 py-2.5 rounded-xl bg-[#861B4D] hover:bg-[#6D143D] text-white text-xs font-bold transition shadow-xs"
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 text-left">
                {errorMessage && (
                  <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#2D1522] uppercase tracking-wider mb-1.5">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Dr. John / Jane Doe"
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-[#F0C9D9] focus:border-[#861B4D] focus:ring-2 focus:ring-[#861B4D]/20 bg-white text-sm text-[#2D1522] transition outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#2D1522] uppercase tracking-wider mb-1.5">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="e.g. name@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-[#F0C9D9] focus:border-[#861B4D] focus:ring-2 focus:ring-[#861B4D]/20 bg-white text-sm text-[#2D1522] transition outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#2D1522] uppercase tracking-wider mb-1.5">
                      Phone Number (Optional)
                    </label>
                    <input
                      type="tel"
                      placeholder="e.g. +254 700 000 000"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-[#F0C9D9] focus:border-[#861B4D] focus:ring-2 focus:ring-[#861B4D]/20 bg-white text-sm text-[#2D1522] transition outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#2D1522] uppercase tracking-wider mb-1.5">
                      Subject
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Community Health Session Inquiry"
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-[#F0C9D9] focus:border-[#861B4D] focus:ring-2 focus:ring-[#861B4D]/20 bg-white text-sm text-[#2D1522] transition outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#2D1522] uppercase tracking-wider mb-1.5">
                    Your Message *
                  </label>
                  <textarea
                    required
                    rows={4}
                    placeholder="Share the details of your inquiry, collaboration interest, or community health topic..."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-[#F0C9D9] focus:border-[#861B4D] focus:ring-2 focus:ring-[#861B4D]/20 bg-white text-sm text-[#2D1522] transition outline-none resize-y"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 px-6 rounded-xl font-bold text-sm text-[#FCF9F6] bg-[#861B4D] hover:bg-[#6D143D] shadow-md shadow-[#861B4D]/25 hover:shadow-lg transition flex items-center justify-center gap-2 disabled:opacity-60 active:scale-98"
                >
                  {isSubmitting ? (
                    <span>Sending Inquiry...</span>
                  ) : (
                    <>
                      <Send className="w-4 h-4 text-[#C9A24A]" />
                      <span>Submit Inquiry to Margaret Auma</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
