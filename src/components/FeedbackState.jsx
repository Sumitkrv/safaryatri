// Reusable brand-consistent feedback primitives (Phase 04 tokens).

import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, CheckCheck, Info, X } from 'lucide-react';
import { CardSkeletonGrid, EmptyResultState, StatusBanner } from './ui/StatusStates.jsx';

export function Toast({ message, type = 'info', onClose, zIndexClass = 'z-[200]' }) {
  useEffect(() => {
    const t = setTimeout(onClose, 4500);
    return () => clearTimeout(t);
  }, [onClose]);

  const colors = {
    success: { bg: '#1D5C43', icon: <CheckCheck className="w-5 h-5" aria-hidden="true" /> },
    error: { bg: '#A2302B', icon: <AlertCircle className="w-5 h-5" aria-hidden="true" /> },
    info: { bg: '#123D36', icon: <Info className="w-5 h-5 text-[#E7BE7B]" aria-hidden="true" /> },
  };
  const c = colors[type] || colors.info;

  return (
    <motion.div
      role={type === 'error' ? 'alert' : 'status'}
      initial={{ opacity: 0, y: -16, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -12, scale: 0.97 }}
      transition={{ duration: 0.24 }}
      className={`fixed top-24 right-4 sm:right-6 ${zIndexClass} flex items-start gap-3 px-5 py-4 rounded-2xl shadow-[0_18px_40px_-10px_rgba(11,39,34,0.35)] border border-white/10 max-w-sm`}
      style={{ background: c.bg, color: '#F8F5EF' }}
    >
      <span className="shrink-0 mt-0.5">{c.icon}</span>
      <p className="text-sm font-medium leading-relaxed flex-1">{message}</p>
      <button
        type="button"
        onClick={onClose}
        aria-label="Dismiss notification"
        className="shrink-0 opacity-80 hover:opacity-100 transition-opacity ml-1 cursor-pointer"
      >
        <X className="w-4 h-4" aria-hidden="true" />
      </button>
    </motion.div>
  );
}

export function ErrorNotice({ message, className = '' }) {
  if (!message) return null;
  return <StatusBanner tone="error" message={message} className={className} />;
}

export function EmptyState({ icon, title, description, action, className = '' }) {
  return (
    <EmptyResultState
      icon={icon}
      title={title}
      description={description}
      action={action}
      className={className}
    />
  );
}

export function LoadingSkeletonGrid({ count = 3 }) {
  return <CardSkeletonGrid count={count} />;
}
