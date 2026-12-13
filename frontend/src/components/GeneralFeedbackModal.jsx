import React, { useState } from 'react';
import { MessageSquare, Star, CheckCircle2, X, Send, AlertCircle, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { submitUserFeedback } from '../services/db';

export default function GeneralFeedbackModal({ isOpen, onClose, defaultCategory = 'General Feedback', onSubmitted }) {
  const { user, profile } = useAuth();
  const [category, setCategory] = useState(defaultCategory);
  const [message, setMessage] = useState('');
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submittedData, setSubmittedData] = useState(null);
  const [error, setError] = useState(null);

  if (!isOpen) return null;

  const categories = [
    'Bug Report',
    'Feature Request',
    'Detection Accuracy',
    'UI/UX Suggestion',
    'General Feedback'
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!message.trim()) {
      setError('Please provide feedback details before submitting.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const { data, error: err } = await submitUserFeedback({
        userId: user?.id || null,
        userName: profile?.full_name || user?.user_metadata?.full_name || 'Guest User',
        userEmail: profile?.email || user?.email || 'guest@phishhaven.sec',
        category,
        message: message.trim(),
        rating,
      });

      if (err) throw err;

      setSubmittedData(data);
      setSubmitted(true);
      if (onSubmitted) onSubmitted(data);
    } catch (err) {
      setError(err.message || 'Failed to submit feedback. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetAndClose = () => {
    setSubmitted(false);
    setMessage('');
    setRating(5);
    setError(null);
    onClose();
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md transition-opacity"
      onClick={handleResetAndClose}
    >
      <div 
        className="cyber-card max-w-lg w-full p-6 sm:p-8 rounded-2xl border border-cyan-500/30 shadow-2xl shadow-cyan-950/60 relative animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={handleResetAndClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {submitted ? (
          <div className="py-6 text-center space-y-4">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 animate-in zoom-in-75">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-xl font-bold text-slate-100">Feedback Submitted!</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Thank you for contributing to PhishHaven 2.0. Your feedback has been safely logged in the database and forwarded to our security operations team.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 text-xs font-mono text-left space-y-1.5 text-slate-300">
              <div className="flex justify-between">
                <span className="text-slate-500">Category:</span>
                <span className="text-cyan-400 font-bold">{submittedData?.category || category}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Submission Date:</span>
                <span className="text-slate-300">{new Date(submittedData?.created_at || Date.now()).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Status:</span>
                <span className="text-amber-400 font-bold">Pending Review</span>
              </div>
            </div>

            <button
              onClick={handleResetAndClose}
              className="cyber-btn px-6 py-2.5 rounded-xl text-xs font-bold text-slate-950"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Header */}
            <div className="flex items-center space-x-3">
              <div className="p-3 rounded-xl bg-gradient-to-tr from-cyan-500/20 via-blue-600/30 to-violet-600/30 border border-cyan-500/30">
                <MessageSquare className="w-6 h-6 text-cyan-400" />
              </div>
              <div>
                <h3 className="font-extrabold text-slate-100 text-lg tracking-tight">
                  Share Your Feedback
                </h3>
                <p className="text-xs text-slate-400">
                  Help improve detection models, report false positives, or request features
                </p>
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/30 text-rose-300 text-xs flex items-center space-x-2.5">
                <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-400" />
                <span>{error}</span>
              </div>
            )}

            {/* Category Selection */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">Feedback Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-slate-900/90 border border-slate-700/80 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-400 font-mono"
              >
                {categories.map((c) => (
                  <option key={c} value={c} className="bg-slate-900 text-slate-200">
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {/* Rating Stars (1-5) */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300 flex items-center justify-between">
                <span>System Experience Rating</span>
                <span className="text-amber-400 font-mono text-xs">{rating} / 5 Stars</span>
              </label>
              <div className="flex items-center space-x-2 p-2.5 rounded-xl bg-slate-900/60 border border-slate-800">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    className="p-1 text-slate-600 hover:text-amber-400 transition-colors focus:outline-none"
                  >
                    <Star
                      className={`w-5 h-5 ${
                        (hoverRating || rating) >= star
                          ? 'text-amber-400 fill-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.5)]'
                          : 'text-slate-600'
                      } transition-all`}
                    />
                  </button>
                ))}
                <span className="text-[11px] font-mono text-slate-400 ml-2">
                  {rating === 5 && 'Outstanding detection & speed'}
                  {rating === 4 && 'Good accuracy'}
                  {rating === 3 && 'Average performance'}
                  {rating <= 2 && 'Needs improvement'}
                </span>
              </div>
            </div>

            {/* Message Details */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">Your Message</label>
              <textarea
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Describe your suggestion, bug report, or detection observation in detail..."
                className="w-full bg-slate-900/90 border border-slate-700/80 rounded-xl p-3 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 resize-none"
              />
              <div className="flex justify-between text-[11px] text-slate-500">
                <span>Markdown & logs supported</span>
                <span>{message.length} characters</span>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full cyber-btn py-3 px-4 rounded-xl text-xs font-bold text-slate-950 flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              <span>{loading ? 'Submitting to Supabase...' : 'Submit Feedback'}</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
