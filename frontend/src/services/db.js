import { supabase, isSupabaseConfigured } from './supabase';

// Local storage keys for fallback demo mode
const LS_SCANS = 'phishhaven_demo_scans';
const LS_FEEDBACK = 'phishhaven_demo_feedback';
const LS_USERS = 'phishhaven_demo_users';
const LS_AUDIT = 'phishhaven_demo_audit';

// Initial mock data for zero-config demonstration
const defaultMockUsers = [
  {
    id: 'user-01',
    full_name: 'Alex Rivera',
    email: 'alex.rivera@defenselab.org',
    role: 'user',
    is_suspended: false,
    created_at: new Date(Date.now() - 45 * 86400000).toISOString(),
    total_scans: 84,
  },
  {
    id: 'user-02',
    full_name: 'Dr. Sarah Vance',
    email: 's.vance@mitvpu.ac.in',
    role: 'admin',
    is_suspended: false,
    created_at: new Date(Date.now() - 90 * 86400000).toISOString(),
    total_scans: 312,
  },
  {
    id: 'user-03',
    full_name: 'Devin Zhao',
    email: 'devin.zhao@threatintel.com',
    role: 'user',
    is_suspended: false,
    created_at: new Date(Date.now() - 15 * 86400000).toISOString(),
    total_scans: 41,
  },
  {
    id: 'user-04',
    full_name: 'Marcus Brody',
    email: 'marcus@suspect-crawler.net',
    role: 'user',
    is_suspended: true,
    created_at: new Date(Date.now() - 60 * 86400000).toISOString(),
    total_scans: 9,
  },
];

const defaultMockFeedback = [
  {
    id: 'fb-01',
    user_id: 'user-01',
    user_name: 'Alex Rivera',
    user_email: 'alex.rivera@defenselab.org',
    category: 'Detection Accuracy',
    message: 'The model correctly flagged a brand-new IDN homograph impersonating PayPal that bypassed standard DNS blacklists. Excellent explainability breakdown!',
    rating: 5,
    status: 'Resolved',
    is_read: true,
    created_at: new Date(Date.now() - 2 * 86400000).toISOString(),
  },
  {
    id: 'fb-02',
    user_id: 'user-03',
    user_name: 'Devin Zhao',
    user_email: 'devin.zhao@threatintel.com',
    category: 'Feature Request',
    message: 'Could we export batch URL scan results directly to STIX/TAXII format or JSON report download?',
    rating: 4,
    status: 'In Progress',
    is_read: false,
    created_at: new Date(Date.now() - 1 * 86400000).toISOString(),
  },
  {
    id: 'fb-03',
    user_id: 'user-01',
    user_name: 'Alex Rivera',
    user_email: 'alex.rivera@defenselab.org',
    category: 'UI/UX Suggestion',
    message: 'Adding a quick copy button next to the extracted feature matrix would save analysts lots of time during incident triage.',
    rating: 5,
    status: 'Pending',
    is_read: false,
    created_at: new Date(Date.now() - 4 * 3600000).toISOString(),
  },
  {
    id: 'fb-04',
    user_id: 'user-04',
    user_name: 'Marcus Brody',
    user_email: 'marcus@suspect-crawler.net',
    category: 'Bug Report',
    message: 'Encountered high latency on deeply nested redirects (>4 hops).',
    rating: 3,
    status: 'Pending',
    is_read: false,
    created_at: new Date(Date.now() - 10 * 3600000).toISOString(),
  },
];

const defaultMockScans = [
  {
    id: 'scan-01',
    user_id: 'demo-user-id',
    submitted_url: 'http://paypa1-security-verification.com/login.php',
    prediction: 'Phishing',
    risk_score: 94.5,
    confidence: 0.98,
    scanned_at: new Date(Date.now() - 2 * 3600000).toISOString(),
  },
  {
    id: 'scan-02',
    user_id: 'demo-user-id',
    submitted_url: 'https://www.google.com/search?q=cybersecurity+defense',
    prediction: 'Safe',
    risk_score: 4.2,
    confidence: 0.99,
    scanned_at: new Date(Date.now() - 5 * 3600000).toISOString(),
  },
  {
    id: 'scan-03',
    user_id: 'demo-user-id',
    submitted_url: 'http://a0b1c2d3e4f5a6b7.paypal-auth-verify.xyz/login',
    prediction: 'Phishing',
    risk_score: 98.1,
    confidence: 0.96,
    scanned_at: new Date(Date.now() - 12 * 3600000).toISOString(),
  },
  {
    id: 'scan-04',
    user_id: 'user-01',
    submitted_url: 'https://github.com/torvalds/linux',
    prediction: 'Safe',
    risk_score: 2.1,
    confidence: 0.99,
    scanned_at: new Date(Date.now() - 18 * 3600000).toISOString(),
  },
  {
    id: 'scan-05',
    user_id: 'user-03',
    submitted_url: 'http://bit.ly/sample-link',
    prediction: 'Suspicious',
    risk_score: 58.0,
    confidence: 0.88,
    scanned_at: new Date(Date.now() - 24 * 3600000).toISOString(),
  },
  {
    id: 'scan-06',
    user_id: null,
    submitted_url: 'http://chase-bank-verify-account.top/auth',
    prediction: 'Phishing',
    risk_score: 91.0,
    confidence: 0.95,
    scanned_at: new Date(Date.now() - 36 * 3600000).toISOString(),
  },
];

const defaultMockAudit = [
  {
    id: 'audit-01',
    admin_id: 'user-02',
    admin_email: 's.vance@mitvpu.ac.in',
    action: 'UPDATE_FEEDBACK_STATUS',
    target_type: 'feedback',
    target_id: 'fb-01',
    details: { old_status: 'In Progress', new_status: 'Resolved' },
    created_at: new Date(Date.now() - 24 * 3600000).toISOString(),
  },
  {
    id: 'audit-02',
    admin_id: 'user-02',
    admin_email: 's.vance@mitvpu.ac.in',
    action: 'SUSPEND_USER',
    target_type: 'profiles',
    target_id: 'user-04',
    details: { reason: 'Suspected automated scraping' },
    created_at: new Date(Date.now() - 48 * 3600000).toISOString(),
  },
];

// Helper to get fallback data from localStorage
const getLocal = (key, fallback) => {
  try {
    const val = localStorage.getItem(key);
    return val ? JSON.parse(val) : fallback;
  } catch {
    return fallback;
  }
};

const setLocal = (key, data) => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.warn('LocalStorage save failed:', e);
  }
};

// ==============================================================================
// URL SCAN OPERATIONS
// ==============================================================================

export const saveUrlScan = async ({
  userId = null,
  submittedUrl,
  prediction,
  riskScore,
  confidence,
  features = {},
  reasons = [],
}) => {
  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase
        .from('url_scans')
        .insert([
          {
            user_id: userId || null,
            submitted_url: submittedUrl,
            prediction,
            risk_score: parseFloat(riskScore) || 0,
            confidence: parseFloat(confidence) || 0,
            features,
            reasons,
          },
        ])
        .select()
        .single();

      if (error) throw error;
      return { data, error: null };
    } catch (err) {
      console.warn('Supabase scan save error, falling back to local store:', err);
    }
  }

  // Local fallback
  const scans = getLocal(LS_SCANS, defaultMockScans);
  const newScan = {
    id: `scan-${Date.now()}`,
    user_id: userId,
    submitted_url: submittedUrl,
    prediction,
    risk_score: parseFloat(riskScore) || 0,
    confidence: parseFloat(confidence) || 0,
    features,
    reasons,
    scanned_at: new Date().toISOString(),
  };
  scans.unshift(newScan);
  setLocal(LS_SCANS, scans);
  return { data: newScan, error: null };
};

export const getUserScans = async (userId, { limit = 20, search = '', prediction = 'all' } = {}) => {
  if (isSupabaseConfigured() && userId) {
    try {
      let query = supabase
        .from('url_scans')
        .select('*')
        .eq('user_id', userId)
        .order('scanned_at', { ascending: false })
        .limit(limit);

      if (prediction !== 'all') {
        query = query.eq('prediction', prediction);
      }
      if (search.trim()) {
        query = query.ilike('submitted_url', `%${search.trim()}%`);
      }

      const { data, error } = await query;
      if (error) throw error;
      return { data: data || [], error: null };
    } catch (err) {
      console.warn('Supabase getUserScans error:', err);
    }
  }

  // Local fallback
  let scans = getLocal(LS_SCANS, defaultMockScans);
  if (userId) {
    scans = scans.filter((s) => s.user_id === userId || s.user_id === 'demo-user-id');
  }
  if (prediction !== 'all') {
    scans = scans.filter((s) => s.prediction.toLowerCase() === prediction.toLowerCase());
  }
  if (search.trim()) {
    scans = scans.filter((s) => s.submitted_url.toLowerCase().includes(search.toLowerCase()));
  }
  return { data: scans.slice(0, limit), error: null };
};

export const getUserScanStats = async (userId) => {
  const { data: scans } = await getUserScans(userId, { limit: 1000 });
  const total = scans.length;
  const phishing = scans.filter((s) => s.prediction === 'Phishing').length;
  const safe = scans.filter((s) => s.prediction === 'Safe').length;
  const suspicious = scans.filter((s) => s.prediction === 'Suspicious').length;

  return {
    total,
    phishing,
    safe,
    suspicious,
  };
};

export const getAllScans = async ({ limit = 50, search = '', prediction = 'all' } = {}) => {
  if (isSupabaseConfigured()) {
    try {
      let query = supabase
        .from('url_scans')
        .select(`
          *,
          profiles:user_id ( full_name, email )
        `)
        .order('scanned_at', { ascending: false })
        .limit(limit);

      if (prediction !== 'all') {
        query = query.eq('prediction', prediction);
      }
      if (search.trim()) {
        query = query.ilike('submitted_url', `%${search.trim()}%`);
      }

      const { data, error } = await query;
      if (error) throw error;
      return { data: data || [], error: null };
    } catch (err) {
      console.warn('Supabase getAllScans error:', err);
    }
  }

  // Fallback
  let scans = getLocal(LS_SCANS, defaultMockScans);
  if (prediction !== 'all') {
    scans = scans.filter((s) => s.prediction.toLowerCase() === prediction.toLowerCase());
  }
  if (search.trim()) {
    scans = scans.filter((s) => s.submitted_url.toLowerCase().includes(search.toLowerCase()));
  }
  return { data: scans.slice(0, limit), error: null };
};

// ==============================================================================
// FEEDBACK OPERATIONS
// ==============================================================================

export const submitUserFeedback = async ({ userId, userEmail, userName, category, message, rating = 5 }) => {
  if (isSupabaseConfigured() && userId) {
    try {
      const { data, error } = await supabase
        .from('feedback')
        .insert([
          {
            user_id: userId,
            category,
            message,
            rating: parseInt(rating, 10),
            status: 'Pending',
            is_read: false,
          },
        ])
        .select()
        .single();

      if (error) throw error;
      return { data, error: null };
    } catch (err) {
      console.warn('Supabase submitUserFeedback error:', err);
    }
  }

  // Local fallback
  const feedbackList = getLocal(LS_FEEDBACK, defaultMockFeedback);
  const newFeedback = {
    id: `fb-${Date.now()}`,
    user_id: userId || 'demo-user-id',
    user_name: userName || 'Current User',
    user_email: userEmail || 'user@phishhaven.sec',
    category,
    message,
    rating: parseInt(rating, 10),
    status: 'Pending',
    is_read: false,
    created_at: new Date().toISOString(),
  };
  feedbackList.unshift(newFeedback);
  setLocal(LS_FEEDBACK, feedbackList);
  return { data: newFeedback, error: null };
};

export const getUserFeedbackList = async (userId) => {
  if (isSupabaseConfigured() && userId) {
    try {
      const { data, error } = await supabase
        .from('feedback')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return { data: data || [], error: null };
    } catch (err) {
      console.warn('Supabase getUserFeedbackList error:', err);
    }
  }

  const list = getLocal(LS_FEEDBACK, defaultMockFeedback);
  const filtered = list.filter((f) => f.user_id === userId || f.user_id === 'demo-user-id' || f.user_id === 'user-01');
  return { data: filtered, error: null };
};

export const getAllFeedback = async ({ search = '', category = 'all', status = 'all', isRead = 'all', sortBy = 'newest' } = {}) => {
  if (isSupabaseConfigured()) {
    try {
      let query = supabase
        .from('feedback')
        .select(`
          *,
          profiles:user_id ( full_name, email )
        `);

      if (category !== 'all') query = query.eq('category', category);
      if (status !== 'all') query = query.eq('status', status);
      if (isRead !== 'all') query = query.eq('is_read', isRead === 'read');

      if (sortBy === 'newest') query = query.order('created_at', { ascending: false });
      else if (sortBy === 'oldest') query = query.order('created_at', { ascending: true });
      else if (sortBy === 'rating') query = query.order('rating', { ascending: false });

      const { data, error } = await query;
      if (error) throw error;

      let formatted = (data || []).map((f) => ({
        ...f,
        user_name: f.profiles?.full_name || 'Anonymous User',
        user_email: f.profiles?.email || 'N/A',
      }));

      if (search.trim()) {
        const s = search.toLowerCase();
        formatted = formatted.filter(
          (f) =>
            f.user_name.toLowerCase().includes(s) ||
            f.user_email.toLowerCase().includes(s) ||
            f.message.toLowerCase().includes(s)
        );
      }

      return { data: formatted, error: null };
    } catch (err) {
      console.warn('Supabase getAllFeedback error:', err);
    }
  }

  // Local fallback
  let list = getLocal(LS_FEEDBACK, defaultMockFeedback);
  if (category !== 'all') list = list.filter((f) => f.category === category);
  if (status !== 'all') list = list.filter((f) => f.status === status);
  if (isRead !== 'all') list = list.filter((f) => (isRead === 'read' ? f.is_read : !f.is_read));

  if (search.trim()) {
    const s = search.toLowerCase();
    list = list.filter(
      (f) =>
        f.user_name?.toLowerCase().includes(s) ||
        f.user_email?.toLowerCase().includes(s) ||
        f.message.toLowerCase().includes(s)
    );
  }

  if (sortBy === 'newest') list.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  else if (sortBy === 'oldest') list.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
  else if (sortBy === 'rating') list.sort((a, b) => b.rating - a.rating);

  return { data: list, error: null };
};

export const updateFeedbackStatus = async (feedbackId, newStatus, adminId = null) => {
  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase
        .from('feedback')
        .update({ status: newStatus, is_read: true })
        .eq('id', feedbackId)
        .select()
        .single();

      if (error) throw error;
      await logAuditAction({
        adminId,
        action: 'UPDATE_FEEDBACK_STATUS',
        targetType: 'feedback',
        targetId: feedbackId,
        details: { new_status: newStatus },
      });
      return { data, error: null };
    } catch (err) {
      console.warn('Supabase updateFeedbackStatus error:', err);
    }
  }

  const list = getLocal(LS_FEEDBACK, defaultMockFeedback);
  const item = list.find((f) => f.id === feedbackId);
  if (item) {
    item.status = newStatus;
    item.is_read = true;
    setLocal(LS_FEEDBACK, list);
    await logAuditAction({
      adminId,
      action: 'UPDATE_FEEDBACK_STATUS',
      targetType: 'feedback',
      targetId: feedbackId,
      details: { new_status: newStatus },
    });
  }
  return { data: item, error: null };
};

export const markFeedbackRead = async (feedbackId, isRead, adminId = null) => {
  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase
        .from('feedback')
        .update({ is_read: isRead })
        .eq('id', feedbackId)
        .select()
        .single();
      if (error) throw error;
      return { data, error: null };
    } catch (err) {
      console.warn('Supabase markFeedbackRead error:', err);
    }
  }

  const list = getLocal(LS_FEEDBACK, defaultMockFeedback);
  const item = list.find((f) => f.id === feedbackId);
  if (item) {
    item.is_read = isRead;
    setLocal(LS_FEEDBACK, list);
  }
  return { data: item, error: null };
};

export const deleteFeedback = async (feedbackId, adminId = null) => {
  if (isSupabaseConfigured()) {
    try {
      const { error } = await supabase.from('feedback').delete().eq('id', feedbackId);
      if (error) throw error;
      await logAuditAction({
        adminId,
        action: 'DELETE_FEEDBACK',
        targetType: 'feedback',
        targetId: feedbackId,
        details: { deleted_at: new Date().toISOString() },
      });
      return { error: null };
    } catch (err) {
      return { error: err };
    }
  }

  let list = getLocal(LS_FEEDBACK, defaultMockFeedback);
  list = list.filter((f) => f.id !== feedbackId);
  setLocal(LS_FEEDBACK, list);
  await logAuditAction({
    adminId,
    action: 'DELETE_FEEDBACK',
    targetType: 'feedback',
    targetId: feedbackId,
    details: { deleted_at: new Date().toISOString() },
  });
  return { error: null };
};

// ==============================================================================
// USER MANAGEMENT OPERATIONS
// ==============================================================================

export const getAllUsers = async ({ search = '' } = {}) => {
  if (isSupabaseConfigured()) {
    try {
      let query = supabase.from('profiles').select('*').order('created_at', { ascending: false });
      if (search.trim()) {
        query = query.or(`full_name.ilike.%${search.trim()}%,email.ilike.%${search.trim()}%`);
      }
      const { data, error } = await query;
      if (error) throw error;
      return { data: data || [], error: null };
    } catch (err) {
      console.warn('Supabase getAllUsers error:', err);
    }
  }

  let users = getLocal(LS_USERS, defaultMockUsers);
  if (search.trim()) {
    const s = search.toLowerCase();
    users = users.filter((u) => u.full_name.toLowerCase().includes(s) || u.email.toLowerCase().includes(s));
  }
  return { data: users, error: null };
};

export const updateUserRole = async (userId, newRole, adminId = null) => {
  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .update({ role: newRole })
        .eq('id', userId)
        .select()
        .single();
      if (error) throw error;
      await logAuditAction({
        adminId,
        action: 'UPDATE_USER_ROLE',
        targetType: 'profiles',
        targetId: userId,
        details: { new_role: newRole },
      });
      return { data, error: null };
    } catch (err) {
      return { data: null, error: err };
    }
  }

  const users = getLocal(LS_USERS, defaultMockUsers);
  const u = users.find((item) => item.id === userId);
  if (u) {
    u.role = newRole;
    setLocal(LS_USERS, users);
    await logAuditAction({
      adminId,
      action: 'UPDATE_USER_ROLE',
      targetType: 'profiles',
      targetId: userId,
      details: { new_role: newRole },
    });
  }
  return { data: u, error: null };
};

export const toggleUserSuspension = async (userId, isSuspended, adminId = null) => {
  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .update({ is_suspended: isSuspended })
        .eq('id', userId)
        .select()
        .single();
      if (error) throw error;
      await logAuditAction({
        adminId,
        action: isSuspended ? 'SUSPEND_USER' : 'UNSUSPEND_USER',
        targetType: 'profiles',
        targetId: userId,
        details: { is_suspended: isSuspended },
      });
      return { data, error: null };
    } catch (err) {
      return { data: null, error: err };
    }
  }

  const users = getLocal(LS_USERS, defaultMockUsers);
  const u = users.find((item) => item.id === userId);
  if (u) {
    u.is_suspended = isSuspended;
    setLocal(LS_USERS, users);
    await logAuditAction({
      adminId,
      action: isSuspended ? 'SUSPEND_USER' : 'UNSUSPEND_USER',
      targetType: 'profiles',
      targetId: userId,
      details: { is_suspended: isSuspended },
    });
  }
  return { data: u, error: null };
};

// ==============================================================================
// AUDIT LOGS & ADMIN METRICS
// ==============================================================================

export const logAuditAction = async ({ adminId, action, targetType, targetId, details = {} }) => {
  if (isSupabaseConfigured()) {
    try {
      await supabase.from('admin_audit_logs').insert([
        {
          admin_id: adminId || null,
          action,
          target_type: targetType,
          target_id: String(targetId),
          details,
        },
      ]);
    } catch (e) {
      console.warn('Audit log write error:', e);
    }
  }

  const logs = getLocal(LS_AUDIT, defaultMockAudit);
  logs.unshift({
    id: `audit-${Date.now()}`,
    admin_id: adminId || 'admin',
    admin_email: 'admin@phishhaven.sec',
    action,
    target_type: targetType,
    target_id: String(targetId),
    details,
    created_at: new Date().toISOString(),
  });
  setLocal(LS_AUDIT, logs);
};

export const getAdminAuditLogs = async ({ limit = 50 } = {}) => {
  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase
        .from('admin_audit_logs')
        .select(`
          *,
          profiles:admin_id ( full_name, email )
        `)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) throw error;
      const formatted = (data || []).map((l) => ({
        ...l,
        admin_name: l.profiles?.full_name || 'Admin',
        admin_email: l.profiles?.email || 'N/A',
      }));
      return { data: formatted, error: null };
    } catch (err) {
      console.warn('Supabase getAdminAuditLogs error:', err);
    }
  }

  const logs = getLocal(LS_AUDIT, defaultMockAudit);
  return { data: logs.slice(0, limit), error: null };
};

export const getAdminOverviewMetrics = async () => {
  const { data: users } = await getAllUsers();
  const { data: scans } = await getAllScans({ limit: 1000 });
  const { data: feedback } = await getAllFeedback();

  const totalUsers = users.length;
  const totalScans = scans.length;
  const phishingScans = scans.filter((s) => s.prediction === 'Phishing').length;
  const safeScans = scans.filter((s) => s.prediction === 'Safe').length;
  const totalFeedback = feedback.length;
  const unreadFeedback = feedback.filter((f) => !f.is_read).length;

  return {
    totalUsers,
    totalScans,
    phishingScans,
    safeScans,
    totalFeedback,
    unreadFeedback,
  };
};
