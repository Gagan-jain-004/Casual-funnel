import "./globals.css";

export const metadata = {
  title: "CausalFunnel - User Analytics Dashboard",
  description: "A professional real-time session tracking, user journey, and click heatmap visualization tool built for hiring evaluation.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <title>{metadata.title}</title>
        <meta name="description" content={metadata.description} />
      </head>
      <body>
        <header className="navbar">
          <div className="logo" id="nav-brand-logo">
            <span>⚡</span> CausalFunnel
          </div>
          <nav className="nav-links">
            <a href="/" className="nav-link" id="nav-link-dashboard">
              Analytics Dashboard
            </a>
            <a href="/demo" target="_blank" rel="noopener noreferrer" className="nav-link" id="nav-link-demo" style={{
              background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.2), rgba(6, 182, 212, 0.2))',
              border: '1px solid rgba(99, 102, 241, 0.3)',
              color: '#a5b4fc',
              fontWeight: '600'
            }}>
               Open Demo Site ↗
            </a>
          </nav>
        </header>
        <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          {children}
        </main>
      </body>
    </html>
  );
}
