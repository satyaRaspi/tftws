import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowRight, ShieldCheck, Cpu, Database, Users, Mail, Phone, Linkedin, Menu, X } from 'lucide-react';
import './styles.css';

const API_BASE = import.meta.env.VITE_API_BASE || '';

function App() {
  const [config, setConfig] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', linkedin: '', industry: '', jobTitle: '', interest: 'Whitepaper Access' });
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    fetch(`${API_BASE}/api/config`)
      .then((r) => r.json())
      .then(setConfig)
      .catch(() => setConfig(fallbackConfig));
  }, []);

  const nav = useMemo(() => config?.navigation || [], [config]);
  if (!config) return <div className="loading">Loading Truflux...</div>;

  async function submitLead(e) {
    e.preventDefault();
    const res = await fetch(`${API_BASE}/api/leads`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    });
    if (res.ok) setSubmitted(true);
  }

  return (
    <main>
      <header className="site-header">
        <a className="brand" href={config.brand.homeUrl}>
          <img src={config.brand.logo} alt="Truflux logo" onError={(e) => (e.currentTarget.style.display = 'none')} />
          <span>{config.brand.name}</span>
        </a>
        <button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">
          {menuOpen ? <X /> : <Menu />}
        </button>
        <nav className={menuOpen ? 'open' : ''}>
          {nav.map((item) => <a key={item.label} href={item.href}>{item.label}</a>)}
          <a className="nav-cta" href={config.hero.cta.href}>{config.hero.cta.label}</a>
        </nav>
      </header>

      <section className="hero" id="home">
        <div className="hero-content">
          <p className="eyebrow">{config.hero.eyebrow}</p>
          <h1>{config.hero.title}</h1>
          <p className="hero-subtitle">{config.hero.subtitle}</p>
          <div className="hero-actions">
            <a className="primary-btn" href={config.hero.cta.href}>{config.hero.cta.label}<ArrowRight size={18} /></a>
            <a className="secondary-btn" href={config.hero.secondaryCta.href}>{config.hero.secondaryCta.label}</a>
          </div>
        </div>
        <div className="hero-card">
          <p>{config.hero.card.kicker}</p>
          <h2>{config.hero.card.title}</h2>
          <ul>{config.hero.card.points.map((p) => <li key={p}>{p}</li>)}</ul>
        </div>
      </section>

      <section className="section" id="solutions">
        <p className="eyebrow">{config.sections.solutions.eyebrow}</p>
        <h2>{config.sections.solutions.title}</h2>
        <div className="grid cards">
          {config.sections.solutions.items.map((item, idx) => (
            <article className="card" key={item.title}>
              {idx % 3 === 0 ? <ShieldCheck /> : idx % 3 === 1 ? <Cpu /> : <Database />}
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section split" id="approach">
        <div>
          <p className="eyebrow">{config.sections.approach.eyebrow}</p>
          <h2>{config.sections.approach.title}</h2>
        </div>
        <div className="steps">
          {config.sections.approach.steps.map((step, i) => (
            <div className="step" key={step.title}>
              <span>{String(i + 1).padStart(2, '0')}</span>
              <div><h3>{step.title}</h3><p>{step.description}</p></div>
            </div>
          ))}
        </div>
      </section>

      <section className="section dark" id="whitepapers">
        <p className="eyebrow">{config.sections.whitepapers.eyebrow}</p>
        <h2>{config.sections.whitepapers.title}</h2>
        <p>{config.sections.whitepapers.intro}</p>
        <div className="grid papers">
          {config.sections.whitepapers.items.map((paper) => (
            <article className="paper" key={paper.title}>
              <h3>{paper.title}</h3>
              <p>{paper.summary}</p>
              <a href="#lead-form">Request access</a>
            </article>
          ))}
        </div>
      </section>

      <section className="section contact" id="lead-form">
        <div>
          <p className="eyebrow">Start a conversation</p>
          <h2>{submitted ? config.leadForm.successTitle : config.leadForm.title}</h2>
          <p>{submitted ? config.leadForm.successMessage : config.leadForm.subtitle}</p>
        </div>
        {!submitted && (
          <form onSubmit={submitLead}>
            {['name','email','phone','linkedin','industry','jobTitle'].map((field) => (
              <label key={field}>{config.leadForm.labels[field]}
                <input required={['name','email'].includes(field)} type={field === 'email' ? 'email' : 'text'} value={form[field]} onChange={(e) => setForm({ ...form, [field]: e.target.value })} />
              </label>
            ))}
            <button className="primary-btn" type="submit">Submit<ArrowRight size={18} /></button>
          </form>
        )}
      </section>

      <footer>
        <div><strong>{config.brand.name}</strong><p>{config.footer.note}</p></div>
        <div className="footer-links">
          <a href={`mailto:${config.footer.email}`}><Mail size={16} />{config.footer.email}</a>
          <a href={`tel:${config.footer.phone}`}><Phone size={16} />{config.footer.phone}</a>
          <a href={config.footer.linkedin}><Linkedin size={16} />LinkedIn</a>
        </div>
      </footer>
    </main>
  );
}

const fallbackConfig = { brand: { name: 'Truflux Technologies', logo: '/logo.png', homeUrl: '/' }, navigation: [], hero: { eyebrow: 'Technology with purpose', title: 'Build practical digital platforms for real-world impact.', subtitle: 'Configurable technology solutions for businesses, communities and public-service ecosystems.', cta: { label: 'Talk to us', href: '#lead-form' }, secondaryCta: { label: 'Explore solutions', href: '#solutions' }, card: { kicker: 'Core focus', title: 'User-centric innovation', points: ['Secure platforms', 'Scalable architecture', 'Measurable outcomes'] } }, sections: { solutions: { eyebrow: 'Solutions', title: 'What we build', items: [] }, approach: { eyebrow: 'Approach', title: 'How we deliver', steps: [] }, whitepapers: { eyebrow: 'Insights', title: 'Whitepapers', intro: '', items: [] } }, leadForm: { title: 'Request access', subtitle: '', successTitle: 'Thank you', successMessage: 'We received your details.', labels: {} }, footer: { note: '', email: '', phone: '', linkedin: '#' } };

createRoot(document.getElementById('root')).render(<App />);
