# PhishHaven 2.0 – Supabase Integration & Admin Setup Guide

Welcome to the enterprise upgrade of **PhishHaven 2.0 – AI-Based Phishing URL Detection System**. This document outlines step-by-step instructions for connecting your Supabase project, executing the database schema, configuring Row Level Security (RLS), setting up the first Administrator account, and operating the system in both production and demo environments.

---

## 1. Prerequisites & Overview

PhishHaven 2.0 integrates Supabase for:
- **Authentication**: Email/password registration, login with persistent sessions, password reset, and secure JWT handling.
- **Profiles Table (`public.profiles`)**: Synchronized 1-to-1 with `auth.users` via database triggers with role-based access (`user` or `admin`).
- **URL Scans Table (`public.url_scans`)**: Real-time logging of user/guest scan events, risk predictions, confidence metrics, and XAI feature breakdown.
- **Feedback Table (`public.feedback`)**: Universal user feedback system with star ratings (1–5), categories, read tracking, and admin triage status (`Pending`, `In Progress`, `Resolved`).
- **Audit Logs Table (`public.admin_audit_logs`)**: Immutable logging of all administrative actions (user role elevation, suspension, feedback deletion/triage).

---

## 2. Step-by-Step Supabase Setup

### Step 2.1: Create a Supabase Project
1. Navigate to [https://supabase.com](https://supabase.com) and sign in.
2. Click **"New Project"**.
3. Fill in the project details:
   - **Name**: `PhishHaven-2.0` (or your preferred name)
   - **Database Password**: Choose a strong password and save it securely.
   - **Region**: Select the region closest to your users.
4. Click **"Create new project"** and wait ~2 minutes for the database to provision.

---

### Step 2.2: Execute the Database Schema & RLS Policies
1. In your Supabase Dashboard, open the **SQL Editor** from the left navigation panel.
2. Click **"+ New Query"**.
3. Open the file `supabase_schema.sql` located at the root of this project:
   ```
   C:\Rohit\Mini_Project\supabase_schema.sql
   ```
4. Copy the entire contents of `supabase_schema.sql` and paste it into the Supabase SQL Editor query window.
5. Click **"Run"** (or press `Ctrl+Enter`).
6. You should see a success message: `Success. No rows returned`.

> **What this does:**
> - Creates `public.profiles`, `public.url_scans`, `public.feedback`, and `public.admin_audit_logs`.
> - Enables **Row Level Security (RLS)** on all four tables.
> - Configures strict RLS policies ensuring normal users can only access their own scans and feedback, while admins have full view & triage capabilities.
> - Establishes the `handle_new_user()` trigger on `auth.users` so a corresponding profile row is automatically created whenever a user registers.
> - Establishes the `is_admin()` security definer function for role evaluation.

---

### Step 2.3: Retrieve Supabase API Credentials
1. In the Supabase Dashboard, click on **Project Settings** (gear icon) in the bottom-left.
2. Navigate to **API** under Configuration.
3. Locate the following two values:
   - **Project URL** (e.g., `https://xyzprojectid.supabase.co`)
   - **anon / public key** (starts with `eyJhbGciOi...`)

> ⚠️ **SECURITY WARNING:**
> Never copy or place the `service_role` (secret) key into the frontend code or the `.env` file. The frontend only needs the `anon` public key, protected by Supabase Row Level Security (RLS).

---

### Step 2.4: Configure the Frontend Environment Variables
1. In your project, open the `frontend` directory:
   ```
   C:\Rohit\Mini_Project\frontend
   ```
2. Create or edit the `.env` file:
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-publishable-key-here
   ```
3. Restart or rebuild the frontend server:
   ```bash
   cd frontend
   npm run dev
   ```

---

## 3. Creating & Promoting Your First Administrator Account

Because of strict Row Level Security (RLS), users cannot assign themselves the `admin` role through the client API. To create your first Administrator:

### Method A: Via Supabase SQL Editor (Recommended)
1. In the PhishHaven 2.0 web app, click **"Get Started"** or **"Sign In"** -> **"Create Account"**.
2. Register an account with your desired admin email (e.g., `admin@phishhaven.com`).
3. Open the **SQL Editor** in your Supabase Dashboard.
4. Run the following SQL query (replace with the email you registered):
   ```sql
   UPDATE public.profiles
   SET role = 'admin'
   WHERE email = 'admin@phishhaven.com';
   ```
5. In your web app, log out and log back in (or refresh the page).
6. You will now see the purple **"Admin Panel"** button in the top navigation bar, granting access to `/admin`.

### Method B: Demo Mode / Offline Mode
If you run PhishHaven 2.0 without setting up Supabase, the built-in resilient mock engine will automatically activate. You can test admin capabilities immediately by clicking **"Sign In"** -> **"Demo Quick-Access: Sign in as Admin"**.

---

## 4. Database Architecture & Row-Level Security (RLS) Summary

| Table | Description | RLS Policy Summary |
| :--- | :--- | :--- |
| `public.profiles` | User profiles, roles (`user`, `admin`), suspension status | Users view/edit own profile; Admins view/edit all profiles. Role cannot be elevated by standard users. |
| `public.url_scans` | Scanned URLs, ML classifications, risk scores, confidence | Anyone (authenticated or guest) can insert scans; Users view own history; Admins view all scans. |
| `public.feedback` | Category, rating (1–5), message, triage status | Users view/insert own feedback; Admins view, triage, update status, and delete spam. |
| `public.admin_audit_logs` | Immutable audit trail for admin actions | Admins only (SELECT / INSERT). Immutable history. |

---

## 5. Verifying the System

1. **User Registration & Login:**
   - Register a new user at `http://localhost:3000`.
   - Check that the profile appears in `public.profiles` in the Supabase Table Editor.
2. **URL Scanning & Telemetry:**
   - Scan any URL (e.g. `google.com` or `http://paypal-security-update.com`).
   - Navigate to **"User Dashboard"** -> **"Scan History"** to confirm the scan was recorded.
3. **Feedback Submission:**
   - Click the **"Feedback"** button in the navbar.
   - Submit a bug report or UI suggestion.
   - In the **Admin Dashboard** -> **"Feedback Management"**, verify the feedback appears with category, rating, and status.
4. **Admin Triage & Audit Logs:**
   - Update the feedback status to **"In Progress"** or **"Resolved"**.
   - Navigate to **"Security Audit Logs"** to verify that the triage action was recorded.

---

## 6. Support & Troubleshooting

- **Supabase credentials not detected?** Verify that variable names in `frontend/.env` begin with `VITE_` (`VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`).
- **403 Forbidden when accessing `/admin`?** Make sure you have executed the `UPDATE public.profiles SET role = 'admin'` SQL query in Supabase.
- **FastAPI Engine Offline?** Ensure the backend daemon is running:
  ```bash
  cd backend
  python app/main.py
  ```
