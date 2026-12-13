import React, { useState } from 'react';
import { MessageSquare, Check, X, ThumbsUp, ThumbsDown } from 'lucide-react';
import { submitFeedback } from '../services/api';

export default function FeedbackModal({ isOpen, onClose, analysisId, url }) {
  const [feedback, setFeedback] = useState('correct');
  const [comments, setComments] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await submitFeedback({
        analysis_id: analysisId,
        url,
        user_feedback: feedback,
        comments
      });
      setSubmitted(true);
      setTimeout(() => {
        setSubmitted(false);
        onClose();
      }, 1500);
    } catch (err) {
      alert('Error submitting feedback. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="cyber-card max-w-md w-full p-6 rounded-2xl border border-slate-700 relative">
        
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-3 mb-4">
          <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-100 text-base">Submit Analysis Feedback</h3>
            <p className="text-xs text-slate-400">Help improve dataset & model accuracy</p>
          </div>
        </div>

        {submitted ? (
          <div className="py-8 text-center space-y-2">
            <Check className="w-12 h-12 text-emerald-400 mx-auto animate-bounce" />
            <p className="font-bold text-slate-100 text-sm">Thank You!</p>
            <p className="text-xs text-slate-400">Feedback recorded for future model retraining.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            
            <div className="space-y-1.5">
              <label className="text-xs text-slate-400 font-medium">Target URL</label>
              <div className="p-2 rounded bg-slate-900 text-xs font-mono text-cyan-300 truncate border border-slate-800">
                {url}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-slate-400 font-medium">Was this detection correct?</label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setFeedback('correct')}
                  className={`p-2.5 rounded-xl border text-xs font-medium flex flex-col items-center space-y-1 transition-all ${
                    feedback === 'correct'
                      ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800'
                  }`}
                >
                  <ThumbsUp className="w-4 h-4" />
                  <span>Correct</span>
                </button>

                <button
                  type="button"
                  onClick={() => setFeedback('false_positive')}
                  className={`p-2.5 rounded-xl border text-xs font-medium flex flex-col items-center space-y-1 transition-all ${
                    feedback === 'false_positive'
                      ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800'
                  }`}
                >
                  <ThumbsDown className="w-4 h-4" />
                  <span>False Positive</span>
                </button>

                <button
                  type="button"
                  onClick={() => setFeedback('false_negative')}
                  className={`p-2.5 rounded-xl border text-xs font-medium flex flex-col items-center space-y-1 transition-all ${
                    feedback === 'false_negative'
                      ? 'bg-rose-500/20 border-rose-500 text-rose-300'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800'
                  }`}
                >
                  <ThumbsDown className="w-4 h-4" />
                  <span>False Negative</span>
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-slate-400 font-medium">Additional Comments (Optional)</label>
              <textarea
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                placeholder="Explain why the URL was misclassified or provide verified site details..."
                className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500/50 h-20 resize-none"
              />
            </div>

            <div className="flex justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-medium text-slate-400 hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="cyber-btn px-5 py-2 rounded-xl text-xs font-bold"
              >
                {loading ? 'Submitting...' : 'Submit Feedback'}
              </button>
            </div>

          </form>
        )}

      </div>
    </div>
  );
}
