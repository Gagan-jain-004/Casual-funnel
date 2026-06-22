"use client";

import React, { useState, useEffect } from "react";
import Script from "next/script";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

export default function DemoPage() {
  const [activeTab, setActiveTab] = useState("features");
  const [expandedFaq, setExpandedFaq] = useState(null);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [isSubscribed, setIsSubscribed] = useState(false);

  // Mock SPA routing: Change path programmatically to trigger page_view tracker
  const handleTabChange = (tabName) => {
    setActiveTab(tabName);
    if (typeof window !== "undefined") {
      window.history.pushState(null, "", `/demo/${tabName}`);
    }
  };

  const toggleFaq = (index) => {
    setExpandedFaq(expandedFaq === index ? null : index);
  };

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (newsletterEmail.trim()) {
      setIsSubscribed(true);
      setNewsletterEmail("");
    }
  };

  return (
    <>
      {/* Import the client-side tracker served by our backend */}
      <Script 
        src={`${BACKEND_URL}/static/tracker.js`} 
        strategy="afterInteractive"
        onLoad={() => console.log("CF Analytics Tracker loaded in Demo page.")}
      />

      <div style={styles.page}>
        {/* Tracker Status Indicator */}
        <div style={styles.trackerBadge}>
          <div style={styles.pulseDot} className="pulse"></div>
          <span>CF Tracker Active (Backend: {BACKEND_URL})</span>
        </div>

        {/* Hero Section */}
        <section style={styles.hero}>
          <h1 style={styles.heroTitle}>Grow Conversions with Smart Intent Analytics</h1>
          <p style={styles.heroSubtitle}>
            CausalFunnel tracks user sessions in real-time, helping e-commerce businesses run targeted conversion experiments automatically.
          </p>
          <div style={styles.btnGroup}>
            <button style={styles.btnPrimary} id="hero-btn-start">
              Start Free Trial
            </button>
            <button style={styles.btnSecondary} id="hero-btn-watch">
              Watch Demo Video
            </button>
          </div>
        </section>

        {/* Feature Tabs (SPA route switching simulation) */}
        <section style={styles.section}>
          <h2 style={styles.sectionTitle}>Explore Interactive Features</h2>
          <p style={styles.sectionSubtitle}>
            Click the tabs below. It triggers a client-side route update (`history.pushState`) to test SPA page view tracking.
          </p>
          
          <div style={styles.tabsContainer}>
            <button
              id="tab-btn-features"
              onClick={() => handleTabChange("features")}
              style={{
                ...styles.tab,
                ...(activeTab === "features" ? styles.activeTab : {})
              }}
            >
              🛠️ Core Features
            </button>
            <button
              id="tab-btn-funnels"
              onClick={() => handleTabChange("funnels")}
              style={{
                ...styles.tab,
                ...(activeTab === "funnels" ? styles.activeTab : {})
              }}
            >
              📊 Funnel Analytics
            </button>
            <button
              id="tab-btn-pricing"
              onClick={() => handleTabChange("pricing")}
              style={{
                ...styles.tab,
                ...(activeTab === "pricing" ? styles.activeTab : {})
              }}
            >
              💰 Price Sheet
            </button>
          </div>

          <div style={styles.tabContent}>
            {activeTab === "features" && (
              <div style={styles.tabPane} id="pane-features">
                <h3>High-Definition Session Replay</h3>
                <p>Observe exactly how customers browse. Identify friction, record clicks, and understand bottlenecks.</p>
                <div style={styles.featuresGrid}>
                  <div style={styles.featureCard} id="feat-card-1">
                    <h4>Mouse Coordinates Tracking</h4>
                    <p>Calculates precise x/y coordinates of all interactions for visual analytics.</p>
                  </div>
                  <div style={styles.featureCard} id="feat-card-2">
                    <h4>Lightweight Tracker</h4>
                    <p>Loads asynchronously. 0% performance overhead on your website load speeds.</p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "funnels" && (
              <div style={styles.tabPane} id="pane-funnels">
                <h3>Visual Conversion Funnels</h3>
                <p>Convert more traffic. Pinpoint precise drop-offs at every step of your checkout checkout checkout flow.</p>
                <div style={{ ...styles.featuresGrid, gridTemplateColumns: '1fr' }}>
                  <div style={styles.featureCard} id="feat-funnel-step">
                    <h4>Checkout Optimization Demo</h4>
                    <p>Track add-to-carts, information entry, shipping selection, and completed checkouts.</p>
                    <button style={styles.btnPrimarySmall} id="btn-mock-purchase">
                      Simulate Mock Checkout Event
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "pricing" && (
              <div style={styles.tabPane} id="pane-pricing">
                <h3>Simple, Transparent Plans</h3>
                <p>Choose the tier that matches your business growth. Scale up at any time.</p>
                <div style={styles.featuresGrid}>
                  <div style={styles.pricingCard} id="price-card-starter">
                    <h4>Starter Tier</h4>
                    <div style={styles.price}>$29<span>/mo</span></div>
                    <p>Up to 10,000 monthly sessions</p>
                    <button style={styles.btnSecondary} id="btn-select-starter">Select Starter</button>
                  </div>
                  <div style={{ ...styles.pricingCard, border: '1px dashed var(--accent-indigo)' }} id="price-card-growth">
                    <h4>Growth Tier</h4>
                    <div style={styles.price}>$99<span>/mo</span></div>
                    <p>Up to 100,000 monthly sessions</p>
                    <button style={styles.btnPrimary} id="btn-select-growth">Select Growth</button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* FAQs Accordion */}
        <section style={styles.section}>
          <h2 style={styles.sectionTitle}>Frequently Asked Questions</h2>
          <div style={styles.faqContainer}>
            {[
              {
                q: "How does coordinates click tracking work?",
                a: "The tracking script hooks mouse click triggers globally. It captures coordinate click positions (x and y) along with the browser dimensions. These metrics are processed on the backend and mapped onto the visual layout preview on the admin panel dashboard."
              },
              {
                q: "Are cookie permissions needed?",
                a: "No cookies are required! We utilize a temporary, auto-expiring Session Identifier stored securely in browser localStorage. It automatically terminates after 30 minutes of inactive session time."
              },
              {
                q: "Can I track dynamic Single Page Apps?",
                a: "Yes! Our script wraps window history methods. Every navigation state push or pop immediately counts as a new session page view, keeping track of entire customer flows without complete document updates."
              }
            ].map((faq, index) => (
              <div key={index} style={styles.faqItem}>
                <div 
                  style={styles.faqQuestion} 
                  onClick={() => toggleFaq(index)}
                  id={`faq-toggle-${index}`}
                >
                  <h4>{faq.q}</h4>
                  <span>{expandedFaq === index ? "▲" : "▼"}</span>
                </div>
                {expandedFaq === index && (
                  <div style={styles.faqAnswer} id={`faq-answer-${index}`}>
                    <p>{faq.a}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Form Test Section */}
        <section style={styles.newsletterSection}>
          <div style={styles.newsletterCard}>
            <h3>Join our Product Newsletter</h3>
            <p>Get bi-weekly case studies on customer conversion rates.</p>
            {isSubscribed ? (
              <div style={styles.subscribeSuccess} id="newsletter-success">
                🎉 Thank you for subscribing! We've tracked this conversion.
              </div>
            ) : (
              <form onSubmit={handleSubscribe} style={styles.form}>
                <input
                  type="email"
                  placeholder="Enter your email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  style={styles.input}
                  id="newsletter-email-input"
                />
                <button type="submit" style={styles.btnPrimary} id="newsletter-submit-btn">
                  Subscribe
                </button>
              </form>
            )}
          </div>
        </section>

        {/* Demo Footer */}
        <footer style={styles.footer}>
          <p>© 2026 CausalFunnel Analytics Demo Landing Page. All rights reserved.</p>
        </footer>
      </div>
    </>
  );
}

// Inline styles for Demo landing page
const styles = {
  page: {
    maxWidth: "1200px",
    width: "100%",
    margin: "0 auto",
    padding: "2rem",
    display: "flex",
    flexDirection: "column",
    gap: "4rem",
    position: "relative"
  },
  trackerBadge: {
    position: "fixed",
    bottom: "2rem",
    right: "2rem",
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    backgroundColor: "rgba(15, 22, 38, 0.95)",
    border: "1px solid rgba(16, 185, 129, 0.4)",
    padding: "0.75rem 1.25rem",
    borderRadius: "20px",
    fontSize: "0.85rem",
    fontWeight: "600",
    color: "#6ee7b7",
    boxShadow: "0 4px 15px rgba(0, 0, 0, 0.4)",
    zIndex: 9999
  },
  pulseDot: {
    width: "10px",
    height: "10px",
    borderRadius: "50%",
    backgroundColor: "#10b981"
  },
  hero: {
    padding: "5rem 2rem 3rem 2rem",
    textAlign: "center",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "1.5rem",
    background: "radial-gradient(50% 50% at 50% 50%, rgba(99, 102, 241, 0.1) 0%, rgba(8, 12, 20, 0) 100%)",
    borderRadius: "16px"
  },
  heroTitle: {
    fontSize: "3rem",
    fontWeight: "800",
    fontFamily: "var(--font-title)",
    lineHeight: "1.2",
    maxWidth: "800px",
    background: "linear-gradient(135deg, #ffffff 0%, #cbd5e1 100%)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent"
  },
  heroSubtitle: {
    fontSize: "1.2rem",
    color: "var(--text-secondary)",
    maxWidth: "600px"
  },
  btnGroup: {
    display: "flex",
    gap: "1rem",
    marginTop: "1rem"
  },
  btnPrimary: {
    backgroundColor: "var(--accent-indigo)",
    color: "#ffffff",
    padding: "0.8rem 1.75rem",
    borderRadius: "var(--radius-sm)",
    fontWeight: "600",
    fontSize: "1rem",
    boxShadow: "var(--shadow-glow)"
  },
  btnPrimarySmall: {
    backgroundColor: "var(--accent-indigo)",
    color: "#ffffff",
    padding: "0.5rem 1.25rem",
    borderRadius: "var(--radius-sm)",
    fontWeight: "600",
    fontSize: "0.85rem",
    marginTop: "1rem"
  },
  btnSecondary: {
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    border: "1px solid var(--border-color)",
    color: "var(--text-primary)",
    padding: "0.8rem 1.75rem",
    borderRadius: "var(--radius-sm)",
    fontWeight: "600",
    fontSize: "1rem"
  },
  section: {
    display: "flex",
    flexDirection: "column",
    gap: "1rem"
  },
  sectionTitle: {
    fontSize: "2rem",
    fontWeight: "700"
  },
  sectionSubtitle: {
    fontSize: "1rem",
    color: "var(--text-secondary)",
    marginBottom: "1rem"
  },
  tabsContainer: {
    display: "flex",
    gap: "0.5rem",
    borderBottom: "1px solid var(--border-color)",
    paddingBottom: "0.5rem"
  },
  tab: {
    padding: "0.75rem 1.5rem",
    color: "var(--text-secondary)",
    fontWeight: "600",
    fontSize: "1rem",
    borderRadius: "var(--radius-sm)"
  },
  activeTab: {
    color: "var(--text-primary)",
    backgroundColor: "var(--bg-tertiary)",
    borderBottom: "2px solid var(--accent-indigo)"
  },
  tabContent: {
    backgroundColor: "var(--bg-secondary)",
    border: "1px solid var(--border-color)",
    borderRadius: "var(--radius-md)",
    padding: "2rem",
    marginTop: "0.5rem"
  },
  tabPane: {
    display: "flex",
    flexDirection: "column",
    gap: "1rem"
  },
  featuresGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: "1.5rem",
    marginTop: "1.5rem"
  },
  featureCard: {
    backgroundColor: "rgba(255, 255, 255, 0.02)",
    border: "1px solid var(--border-color)",
    padding: "1.5rem",
    borderRadius: "var(--radius-sm)",
    display: "flex",
    flexDirection: "column",
    gap: "0.5rem"
  },
  pricingCard: {
    backgroundColor: "rgba(255, 255, 255, 0.02)",
    border: "1px solid var(--border-color)",
    padding: "2rem 1.5rem",
    borderRadius: "var(--radius-md)",
    textAlign: "center",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "1rem"
  },
  price: {
    fontSize: "2.5rem",
    fontWeight: "800",
    color: "var(--text-primary)",
    span: {
      fontSize: "1rem",
      color: "var(--text-secondary)"
    }
  },
  faqContainer: {
    display: "flex",
    flexDirection: "column",
    gap: "1rem"
  },
  faqItem: {
    backgroundColor: "var(--bg-secondary)",
    border: "1px solid var(--border-color)",
    borderRadius: "var(--radius-sm)",
    overflow: "hidden"
  },
  faqQuestion: {
    padding: "1.25rem 1.5rem",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    cursor: "pointer",
    userSelect: "none"
  },
  faqAnswer: {
    padding: "0 1.5rem 1.25rem 1.5rem",
    borderTop: "1px solid rgba(255,255,255,0.03)"
  },
  newsletterSection: {
    backgroundColor: "var(--bg-secondary)",
    border: "1px solid var(--border-color)",
    borderRadius: "var(--radius-lg)",
    padding: "3rem 2rem",
    background: "linear-gradient(135deg, var(--bg-secondary) 0%, rgba(99, 102, 241, 0.05) 100%)"
  },
  newsletterCard: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    textAlign: "center",
    gap: "1rem",
    maxWidth: "600px",
    margin: "0 auto"
  },
  form: {
    display: "flex",
    width: "100%",
    gap: "0.5rem",
    marginTop: "1rem"
  },
  input: {
    flex: 1,
    padding: "0.8rem 1.25rem",
    backgroundColor: "var(--bg-primary)",
    border: "1px solid var(--border-color)",
    color: "#ffffff",
    borderRadius: "var(--radius-sm)",
    fontSize: "1rem",
    outline: "none"
  },
  subscribeSuccess: {
    backgroundColor: "rgba(16, 185, 129, 0.15)",
    border: "1px solid rgba(16, 185, 129, 0.3)",
    padding: "1rem 2rem",
    borderRadius: "var(--radius-sm)",
    color: "#6ee7b7",
    fontWeight: "600",
    width: "100%",
    marginTop: "1rem"
  },
  footer: {
    borderTop: "1px solid var(--border-color)",
    padding: "2rem 0",
    textAlign: "center",
    color: "var(--text-muted)",
    fontSize: "0.85rem"
  }
};
