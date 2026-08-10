import React from 'react';
import { ShieldCheck, RefreshCw, AlertTriangle, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

interface InitialLoaderProps {
  error?: string | null;
  onRetry?: () => void;
}

export const InitialLoader: React.FC<InitialLoaderProps> = ({ error, onRetry }) => {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#FCF9F6] text-[#2D1522] px-6 text-center select-none overflow-hidden">
      {/* Delicate background ambient glow */}
      <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-[#F8E5EC] rounded-full blur-3xl opacity-70 pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/4 w-80 h-80 bg-[#C9A24A]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 max-w-md w-full flex flex-col items-center space-y-6">
        {/* Monogram Badge */}
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.4 }}
          className="relative"
        >
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-[#861B4D] border-3 border-[#C9A24A] flex items-center justify-center text-[#FCF9F6] shadow-xl shadow-[#861B4D]/25 relative">
            <span className="font-serif font-bold text-3xl sm:text-4xl tracking-wider">MA</span>
            <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-[#C9A24A] text-white flex items-center justify-center shadow-xs">
              <Sparkles className="w-3.5 h-3.5" />
            </div>
          </div>
        </motion.div>

        {/* Identity & Subtitle */}
        <div className="space-y-1.5 text-center">
          <h1 className="font-serif font-bold text-2xl sm:text-3xl text-[#2D1522] tracking-tight">
            Margaret Auma
          </h1>
          <p className="text-xs sm:text-sm font-bold uppercase tracking-widest text-[#861B4D]">
            Community Health Service
          </p>
          <p className="text-[11px] text-[#7E6070] font-medium">
            Ebubayi • Wemilabi Ward • Vihiga County, Kenya
          </p>
        </div>

        {/* Dynamic Status / Error Card */}
        {error ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full bg-white rounded-2xl p-5 border border-red-200 shadow-sm space-y-3.5 text-left"
          >
            <div className="flex items-start gap-3 text-red-700 text-xs">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-red-800">Connection Notice</p>
                <p className="text-red-700/90 mt-0.5 leading-relaxed">{error}</p>
              </div>
            </div>

            {onRetry && (
              <button
                onClick={onRetry}
                className="w-full py-2.5 px-4 rounded-xl bg-[#861B4D] hover:bg-[#6D143D] text-[#FCF9F6] text-xs font-bold transition flex items-center justify-center gap-2 shadow-sm"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry Loading Portfolio</span>
              </button>
            )}
          </motion.div>
        ) : (
          <div className="w-full max-w-xs space-y-3">
            {/* Animated Progress Bar */}
            <div className="w-full h-1.5 bg-[#F8E5EC] rounded-full overflow-hidden border border-[#F0C9D9]">
              <motion.div
                className="h-full bg-gradient-to-r from-[#861B4D] via-[#C9A24A] to-[#861B4D] rounded-full"
                animate={{
                  x: ['-100%', '100%']
                }}
                transition={{
                  repeat: Infinity,
                  duration: 1.4,
                  ease: 'easeInOut'
                }}
                style={{ width: '60%' }}
              />
            </div>

            <div className="flex items-center justify-center gap-1.5 text-[11px] font-semibold text-[#861B4D]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#C9A24A]" />
              <span>Verifying published portfolio data…</span>
            </div>
          </div>
        )}
      </div>

      {/* Footer reassurance */}
      <div className="absolute bottom-6 text-[10px] text-[#7E6070] tracking-wide">
        Official Verified Public Health ePortfolio Portal
      </div>
    </div>
  );
};
