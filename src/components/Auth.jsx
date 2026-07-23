import { useState } from 'react';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
} from 'firebase/auth';
import { auth } from '../firebase';

export default function Auth({ onBack }) {
  const [authTab, setAuthTab] = useState('login'); // 'login' | 'signup'
  const [authStep, setAuthStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [form, setForm] = useState({
    loginEmail: '', loginPassword: '',
    fullName: '', email: '', password: '', confirmPassword: '',
    company: '', industry: '', country: '', website: '',
    purpose: '', teamSize: '', role: '', heardFrom: '',
  });

  const updateField = (key, value) => setForm({ ...form, [key]: value });
  const isLogin = authTab === 'login';

  const switchTab = (tab) => {
    setAuthTab(tab);
    setAuthStep(1);
    setErrorMsg('');
  };

  const friendlyError = (err) => {
    const code = err?.code || '';
    if (code === 'auth/invalid-credential' || code === 'auth/wrong-password') return 'Wrong email or password.';
    if (code === 'auth/user-not-found') return 'No account with that email.';
    if (code === 'auth/email-already-in-use') return 'An account with that email already exists.';
    if (code === 'auth/weak-password') return 'Password should be at least 6 characters.';
    if (code === 'auth/invalid-email') return 'That email doesn’t look valid.';
    if (code === 'auth/network-request-failed') return 'Network error — check your connection.';
    return err?.message || 'Something went wrong.';
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      await signInWithEmailAndPassword(auth, form.loginEmail, form.loginPassword);
    } catch (err) {
      setErrorMsg(friendlyError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const goToNextStep = (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (authStep === 1) {
      if (form.password.length < 6) {
        setErrorMsg('Password should be at least 6 characters.');
        return;
      }
      if (form.password !== form.confirmPassword) {
        setErrorMsg('Passwords don’t match.');
        return;
      }
    }
    setAuthStep(authStep + 1);
  };

  const goToPrevStep = () => { setErrorMsg(''); setAuthStep(authStep - 1); };

  const finishSignup = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, form.email, form.password);
      if (form.fullName) {
        await updateProfile(cred.user, { displayName: form.fullName });
      }
    } catch (err) {
      setErrorMsg(friendlyError(err));
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-left-logo" onClick={onBack} style={{ cursor: 'pointer' }}>TDLA</div>
        <div className="auth-left-content">
          <div className="auth-left-title">
            {isLogin ? <>Welcome<br /><em>back.</em></> : <>Getting<br /><em>started.</em></>}
          </div>
          <div className="auth-left-desc">
            {isLogin
              ? 'Sign in to your TDLA workspace and pick up right where you left off.'
              : 'Create your company workspace in under 2 minutes. No credit card required.'}
          </div>
        </div>
        <div className="auth-left-dots">
          {!isLogin && [1, 2, 3].map((s) => (
            <div key={s} className={`auth-dot${authStep >= s ? ' active' : ''}`} />
          ))}
        </div>
        <div className="auth-left-bg">TDLA</div>
      </div>

      <div className="auth-right">
        <div className="auth-tab-row">
          <button className={`auth-tab${isLogin ? ' active' : ''}`} onClick={() => switchTab('login')}>Log in</button>
          <button className={`auth-tab${!isLogin ? ' active' : ''}`} onClick={() => switchTab('signup')}>Sign up</button>
        </div>

        {errorMsg && (
          <div style={{
            fontFamily: 'var(--serif)', fontStyle: 'italic',
            color: 'var(--oxblood)', fontSize: 14, marginBottom: 20,
            paddingBottom: 16, borderBottom: '1px solid var(--rule)',
          }}>{errorMsg}</div>
        )}

        {isLogin ? (
          <LoginForm
            form={form}
            updateField={updateField}
            onSubmit={handleLogin}
            onSwitchToSignup={() => switchTab('signup')}
            submitting={submitting}
          />
        ) : (
          <SignupWizard
            step={authStep}
            form={form}
            updateField={updateField}
            onNext={goToNextStep}
            onPrev={goToPrevStep}
            onFinish={finishSignup}
            submitting={submitting}
          />
        )}
      </div>
    </div>
  );
}

function LoginForm({ form, updateField, onSubmit, onSwitchToSignup, submitting }) {
  return (
    <>
      <div className="auth-form-title">Log in to TDLA</div>
      <div className="auth-form-sub">Enter your work email and password to continue.</div>
      <form className="auth-form" onSubmit={onSubmit}>
        <Field label="Work email" type="email" value={form.loginEmail} onChange={(v) => updateField('loginEmail', v)} placeholder="you@company.com" required />
        <Field label="Password" type="password" value={form.loginPassword} onChange={(v) => updateField('loginPassword', v)} placeholder="••••••••" required />
        <div className="auth-forgot">Forgot password?</div>
        <button type="submit" className="btn-primary" disabled={submitting}>
          {submitting ? 'Signing in…' : 'Log in'}
        </button>
        <div className="auth-divider">or</div>
        <button type="button" className="btn-secondary" onClick={onSwitchToSignup}>
          Create an account
        </button>
      </form>
    </>
  );
}

function SignupWizard({ step, form, updateField, onNext, onPrev, onFinish, submitting }) {
  return (
    <>
      <WizardProgress step={step} />
      {step === 1 && <SignupStep1 form={form} updateField={updateField} onNext={onNext} />}
      {step === 2 && <SignupStep2 form={form} updateField={updateField} onNext={onNext} onPrev={onPrev} />}
      {step === 3 && <SignupStep3 form={form} updateField={updateField} onFinish={onFinish} onPrev={onPrev} submitting={submitting} />}
    </>
  );
}

function WizardProgress({ step }) {
  const labels = ['Personal info', 'Company info', 'Your setup'];
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 0, marginBottom: 36 }}>
      {[1, 2, 3].map((s, i) => (
        <div key={s} style={{ display: 'flex', alignItems: 'center', flex: i < 2 ? 1 : 'unset' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
            <div className={`wizard-step-dot${step === s ? ' active' : step > s ? ' done' : ''}`}>
              {step > s ? '✓' : s}
            </div>
            <span style={{ fontSize: 10, color: 'var(--mute)', whiteSpace: 'nowrap' }}>{labels[i]}</span>
          </div>
          {i < 2 && (
            <div className={`wizard-step-line${step > s ? ' done' : ''}`} style={{ flex: 1, height: 1, margin: '0 8px', marginBottom: 16 }} />
          )}
        </div>
      ))}
    </div>
  );
}

function SignupStep1({ form, updateField, onNext }) {
  return (
    <>
      <div className="auth-form-title">Personal info</div>
      <div className="auth-form-sub">Start with the basics.</div>
      <form className="auth-form" onSubmit={onNext}>
        <Field label="Full name" value={form.fullName} onChange={(v) => updateField('fullName', v)} placeholder="Alex Morgan" required />
        <Field label="Work email" type="email" value={form.email} onChange={(v) => updateField('email', v)} placeholder="you@company.com" required />
        <Field label="Password" type="password" value={form.password} onChange={(v) => updateField('password', v)} placeholder="Min. 6 characters" required />
        <Field label="Confirm password" type="password" value={form.confirmPassword} onChange={(v) => updateField('confirmPassword', v)} placeholder="Repeat password" required />
        <button type="submit" className="btn-primary">Continue →</button>
      </form>
    </>
  );
}

function SignupStep2({ form, updateField, onNext, onPrev }) {
  return (
    <>
      <div className="auth-form-title">Company info</div>
      <div className="auth-form-sub">Tell us about your organization.</div>
      <form className="auth-form" onSubmit={onNext}>
        <Field label="Company name" value={form.company} onChange={(v) => updateField('company', v)} placeholder="Acme Corp" required />
        <div className="form-row">
          <SelectField label="Industry" value={form.industry} onChange={(v) => updateField('industry', v)} options={['Technology', 'Finance', 'Healthcare', 'Retail', 'Education', 'Other']} required />
          <SelectField label="Country" value={form.country} onChange={(v) => updateField('country', v)} options={['Thailand', 'United States', 'United Kingdom', 'Singapore', 'Japan', 'Other']} required />
        </div>
        <Field label="Company website (optional)" value={form.website} onChange={(v) => updateField('website', v)} placeholder="https://acme.com" />
        <div style={{ display: 'flex', gap: 10 }}>
          <button type="button" className="btn-cancel" onClick={onPrev}>← Back</button>
          <button type="submit" className="btn-create" style={{ flex: 1 }}>Continue →</button>
        </div>
      </form>
    </>
  );
}

function SignupStep3({ form, updateField, onFinish, onPrev, submitting }) {
  return (
    <>
      <div className="auth-form-title">Your setup</div>
      <div className="auth-form-sub">Help us personalize your workspace.</div>
      <form className="auth-form" onSubmit={onFinish}>
        <SelectField label="Purpose of use" value={form.purpose} onChange={(v) => updateField('purpose', v)} options={['Project management', 'Team collaboration', 'Personal task tracking', 'Client deliverables', 'Operations management']} required />
        <div className="form-row">
          <SelectField label="Team size" value={form.teamSize} onChange={(v) => updateField('teamSize', v)} options={['1 – 10', '11 – 50', '51 – 200', '200+']} required />
          <SelectField label="Your role" value={form.role} onChange={(v) => updateField('role', v)} options={['Executive / C-level', 'Manager / Lead', 'Developer', 'Designer', 'Operations', 'Other']} required />
        </div>
        <SelectField label="How did you hear about us?" value={form.heardFrom} onChange={(v) => updateField('heardFrom', v)} options={['Colleague / referral', 'Search engine', 'Social media', 'Blog / article', 'Other']} />
        <div style={{ display: 'flex', gap: 10 }}>
          <button type="button" className="btn-cancel" onClick={onPrev} disabled={submitting}>← Back</button>
          <button type="submit" className="btn-create" style={{ flex: 1 }} disabled={submitting}>
            {submitting ? 'Creating…' : 'Launch my workspace 🚀'}
          </button>
        </div>
      </form>
    </>
  );
}

function Field({ label, value, onChange, type = 'text', placeholder, required }) {
  return (
    <div className="form-group">
      <label className="form-label">{label}</label>
      <input className="form-input" type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} required={required} />
    </div>
  );
}

function SelectField({ label, value, onChange, options, required }) {
  return (
    <div className="form-group">
      <label className="form-label">{label}</label>
      <select className="form-input filter-select" style={{ padding: '12px 14px' }} value={value} onChange={(e) => onChange(e.target.value)} required={required}>
        <option value="">Select…</option>
        {options.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
      </select>
    </div>
  );
}
