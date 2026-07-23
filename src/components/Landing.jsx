import { useState } from 'react';
import { FEATURES, FAQS } from '../data';

export default function Landing({ onGetStarted }) {
  const [openFaq, setOpenFaq] = useState(null);

  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleContactSubmit = (e) => {
    e.preventDefault();
    alert("Message sent! We'll be in touch shortly.");
  };

  return (
    <div className="landing">
      <div className="landing-noise" />

      <nav className="landing-nav">
        <div className="landing-logo">TDLA</div>
        <div className="landing-nav-links">
          <a onClick={() => scrollToSection('features')}>Features</a>
          <a onClick={() => scrollToSection('faq')}>FAQ</a>
          <a onClick={() => scrollToSection('contact')}>Contact</a>
        </div>
        <button className="nav-menu-btn" onClick={onGetStarted}>Sign in</button>
      </nav>

      <section className="landing-hero">
        <div className="hero-text">
          <div className="landing-eyebrow fade-up">The productivity layer for modern teams</div>
          <h1 className="landing-title fade-up fade-up-1">
            Work that<br />
            <em>moves</em><br />
            forward.
          </h1>
        </div>
        <div className="hero-meta fade-up fade-up-2">
          <p className="landing-desc">
            TDLA is the task management platform built for companies that take their craft seriously.
            Organize, delegate, and track work across every team — with editorial clarity at every level.
          </p>
          <div className="landing-ctas">
            <button className="btn-primary" onClick={onGetStarted}>Begin</button>
            <button className="btn-secondary" onClick={() => scrollToSection('features')}>Read more</button>
          </div>
        </div>
        <div className="landing-wordmark">TDLA</div>
      </section>

      <div className="landing-sections">
        <section className="section" id="features">
          <div className="section-label">— Features —</div>
          <h2 className="section-title">
            Every tool<br />
            your team <em>needs.</em>
          </h2>
          <p className="section-sub">
            Designed from the ground up for company-wide use. No bloat. No learning curve.
            Just clarity, executed with intention.
          </p>
          <div className="features-grid">
            {FEATURES.map((f, i) => (
              <div className="feature-card" key={f.name}>
                <div className="feature-icon">{String(i + 1).padStart(2, '0')}</div>
                <div>
                  <div className="feature-name">{f.name}</div>
                  <div className="feature-desc">{f.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="section" id="faq">
          <div className="section-label">— Q & A —</div>
          <h2 className="section-title">
            We've got <em>answers.</em>
          </h2>
          <p className="section-sub">Everything you need to know before getting started.</p>
          <div className="faq-list">
            {FAQS.map((f, i) => (
              <div className="faq-item" key={i}>
                <button
                  className="faq-q"
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                >
                  <span className="faq-q-text">{f.q}</span>
                  <span className="faq-q-icon">{openFaq === i ? 'close' : 'read'}</span>
                </button>
                {openFaq === i && <div className="faq-a">{f.a}</div>}
              </div>
            ))}
          </div>
        </section>

        <section className="section" id="contact">
          <div className="section-label">— Get in touch —</div>
          <div className="contact-grid">
            <div className="contact-info">
              <h3>
                Let's talk<br />
                about your <em>team.</em>
              </h3>
              <p>
                Whether you're onboarding ten people or a thousand, we'd love to help you
                find the right plan and setup for your organization.
              </p>
              <div className="contact-detail">
                <span>hello@tdla.io</span>
                <span>+1 (800) TDLA-001</span>
                <span>Available worldwide</span>
              </div>
            </div>
            <form className="contact-form" onSubmit={handleContactSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">First name</label>
                  <input className="form-input" placeholder="Alex" />
                </div>
                <div className="form-group">
                  <label className="form-label">Last name</label>
                  <input className="form-input" placeholder="Morgan" />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Work email</label>
                <input className="form-input" type="email" placeholder="alex@company.com" />
              </div>
              <div className="form-group">
                <label className="form-label">Company</label>
                <input className="form-input" placeholder="Acme Corp" />
              </div>
              <div className="form-group">
                <label className="form-label">Message</label>
                <textarea className="form-input form-textarea" placeholder="Tell us about your team…" />
              </div>
              <button type="submit" className="btn-primary" style={{ alignSelf: 'flex-start' }}>
                Send message
              </button>
            </form>
          </div>
        </section>

        <footer className="landing-footer">
          <div className="footer-logo">TDLA</div>
          <div className="footer-copy">© 2026 — Made with intent.</div>
        </footer>
      </div>
    </div>
  );
}
