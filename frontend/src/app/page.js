"use client";

import React, { useState, useEffect } from "react";
import { 
  Users, 
  MousePointer, 
  Eye, 
  Clock, 
  Activity, 
  Monitor, 
  Globe, 
  Compass,
  ArrowRight,
  RefreshCw,
  LayoutGrid
} from "lucide-react";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState("sessions"); // "sessions" or "heatmaps"
  const [sessions, setSessions] = useState([]);
  const [selectedSessionId, setSelectedSessionId] = useState(null);
  const [selectedSessionEvents, setSelectedSessionEvents] = useState([]);
  
  // Heatmap states
  const [heatmapUrls, setHeatmapUrls] = useState([]);
  const [selectedHeatmapUrl, setSelectedHeatmapUrl] = useState("");
  const [clickEvents, setClickEvents] = useState([]);
  const [dotStyle, setDotStyle] = useState("glow"); // "glow" or "solid"
  
  // Loading & Error states
  const [loading, setLoading] = useState(true);
  const [loadingEvents, setLoadingEvents] = useState(false);
  const [error, setError] = useState(null);

  // Stats calculation
  const totalSessions = sessions.length;
  const totalPageViews = sessions.reduce((acc, s) => acc + (s.pageViewsCount || 0), 0);
  const totalClicks = sessions.reduce((acc, s) => acc + (s.clicksCount || 0), 0);
  const avgDurationSec = totalSessions 
    ? Math.round(sessions.reduce((acc, s) => acc + (s.durationMs || 0), 0) / totalSessions / 1000) 
    : 0;

  // Fetch initial data
  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      // 1. Fetch sessions
      const resSessions = await fetch(`${BACKEND_URL}/api/sessions`);
      if (!resSessions.ok) throw new Error("Failed to fetch sessions");
      const sessionsData = await resSessions.ok ? await resSessions.json() : [];
      setSessions(sessionsData);

      // Extract unique page URLs from sessions or preset them
      const urls = new Set();
      // Preset default demo URLs to guarantee selection options
      urls.add("http://localhost:3000/demo");
      urls.add("http://localhost:3000/demo/features");
      urls.add("http://localhost:3000/demo/funnels");
      urls.add("http://localhost:3000/demo/pricing");
      
      // Add any dynamically tracked URLs
      sessionsData.forEach(s => {
        // We will query dynamically later, but this builds our initial URL select
      });
      const urlList = Array.from(urls);
      setHeatmapUrls(urlList);
      if (urlList.length > 0 && !selectedHeatmapUrl) {
        setSelectedHeatmapUrl(urlList[0]);
      }

      if (sessionsData.length > 0 && !selectedSessionId) {
        setSelectedSessionId(sessionsData[0].sessionId);
      }
    } catch (err) {
      console.error("Dashboard initialization error:", err);
      setError("Could not connect to the backend server. Please verify the Node.js API server is running on port 5000 and MongoDB is active.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Fetch events for selected session
  useEffect(() => {
    if (!selectedSessionId) return;

    const fetchSessionEvents = async () => {
      setLoadingEvents(true);
      try {
        const res = await fetch(`${BACKEND_URL}/api/sessions/${selectedSessionId}/events`);
        if (res.ok) {
          const data = await res.json();
          setSelectedSessionEvents(data);
        }
      } catch (err) {
        console.error("Error fetching session events:", err);
      } finally {
        setLoadingEvents(false);
      }
    };

    fetchSessionEvents();
  }, [selectedSessionId]);

  // Fetch clicks for heatmap page
  useEffect(() => {
    if (!selectedHeatmapUrl) return;

    const fetchHeatmapData = async () => {
      try {
        const res = await fetch(`${BACKEND_URL}/api/heatmap?url=${encodeURIComponent(selectedHeatmapUrl)}`);
        if (res.ok) {
          const data = await res.json();
          setClickEvents(data);
        }
      } catch (err) {
        console.error("Error fetching heatmap click data:", err);
      }
    };

    fetchHeatmapData();
  }, [selectedHeatmapUrl]);

  const formatDuration = (ms) => {
    if (!ms || ms < 0) return "0s";
    const sec = Math.floor(ms / 1000);
    if (sec < 60) return `${sec}s`;
    const min = Math.floor(sec / 60);
    const remSec = sec % 60;
    return `${min}m ${remSec}s`;
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + " " + date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  const getCleanPath = (urlStr) => {
    try {
      const url = new URL(urlStr);
      return url.pathname + url.search;
    } catch {
      return urlStr;
    }
  };

  return (
    <div style={styles.dashboardContainer}>
      {/* Metrics Row */}
      <div style={styles.metricsRow}>
        <div className="card" style={styles.metricCard}>
          <div style={styles.metricHeader}>
            <span style={styles.metricTitle}>Total Sessions</span>
            <Users size={20} color="var(--accent-indigo)" />
          </div>
          <div style={styles.metricValue}>{loading ? "..." : totalSessions}</div>
          <div style={styles.metricSubtext}>Unique tracked browsers</div>
        </div>

        <div className="card" style={styles.metricCard}>
          <div style={styles.metricHeader}>
            <span style={styles.metricTitle}>Page Views</span>
            <Eye size={20} color="var(--accent-cyan)" />
          </div>
          <div style={styles.metricValue}>{loading ? "..." : totalPageViews}</div>
          <div style={styles.metricSubtext}>SPA & document loadings</div>
        </div>

        <div className="card" style={styles.metricCard}>
          <div style={styles.metricHeader}>
            <span style={styles.metricTitle}>Total Clicks</span>
            <MousePointer size={20} color="var(--accent-purple)" />
          </div>
          <div style={styles.metricValue}>{loading ? "..." : totalClicks}</div>
          <div style={styles.metricSubtext}>Interactive clicks logged</div>
        </div>

        <div className="card" style={styles.metricCard}>
          <div style={styles.metricHeader}>
            <span style={styles.metricTitle}>Avg. Session Duration</span>
            <Clock size={20} color="var(--accent-emerald)" />
          </div>
          <div style={styles.metricValue}>{loading ? "..." : formatDuration(avgDurationSec * 1000)}</div>
          <div style={styles.metricSubtext}>Active session time span</div>
        </div>
      </div>

      {/* Control Navigation Tab */}
      <div style={styles.tabNavCard} className="card">
        <div style={styles.tabNavLinks}>
          <button
            onClick={() => setActiveTab("sessions")}
            style={{
              ...styles.tabButton,
              ...(activeTab === "sessions" ? styles.activeTabButton : {})
            }}
            id="tab-select-sessions"
          >
            📂 Sessions & User Journeys
          </button>
          <button
            onClick={() => setActiveTab("heatmaps")}
            style={{
              ...styles.tabButton,
              ...(activeTab === "heatmaps" ? styles.activeTabButton : {})
            }}
            id="tab-select-heatmaps"
          >
            🔥 Click Heatmaps
          </button>
        </div>
        <button onClick={fetchData} style={styles.refreshButton} id="btn-refresh-data" title="Refresh analytics data">
          <RefreshCw size={16} /> Refresh Data
        </button>
      </div>

      {error && (
        <div style={styles.errorBanner} id="error-banner">
          ⚠️ {error}
        </div>
      )}

      {loading ? (
        <div style={styles.loadingWrapper}>
          <div style={styles.spinner} className="pulse"></div>
          <p>Querying events database...</p>
        </div>
      ) : (
        <>
          {/* TAB 1: SESSIONS VIEW */}
          {activeTab === "sessions" && (
            <div className="workspace-grid">
              {/* Left Column: Sessions List */}
              <div className="card" style={styles.listCard}>
                <h3 style={styles.cardHeader}>Recorded Sessions</h3>
                {sessions.length === 0 ? (
                  <div style={styles.emptyState}>
                    No sessions captured yet. Open the Demo Page and interact to generate events!
                  </div>
                ) : (
                  <div style={styles.listContainer}>
                    {sessions.map((sess) => (
                      <div
                        key={sess.sessionId}
                        onClick={() => setSelectedSessionId(sess.sessionId)}
                        style={{
                          ...styles.listItem,
                          ...(selectedSessionId === sess.sessionId ? styles.activeListItem : {})
                        }}
                        id={`session-item-${sess.sessionId}`}
                      >
                        <div style={styles.listItemHeader}>
                          <span style={styles.sessionTitleText} title={sess.sessionId}>
                            {sess.sessionId.substring(0, 15)}...
                          </span>
                          <span className="badge badge-indigo">
                            {sess.totalEvents} events
                          </span>
                        </div>
                        <div style={styles.listItemMeta}>
                          <span>⏱️ {formatDuration(sess.durationMs)}</span>
                          <span>•</span>
                          <span>{formatDate(sess.updatedAt)}</span>
                        </div>
                        <div style={styles.listItemMetaCounts}>
                          <span style={{ color: 'var(--accent-cyan)' }}>👁️ {sess.pageViewsCount || 0} views</span>
                          <span style={{ color: 'var(--accent-purple)' }}>🖱️ {sess.clicksCount || 0} clicks</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Right Column: User Journey Timeline */}
              <div className="card" style={styles.timelineCard}>
                <h3 style={styles.cardHeader}>User Journey Timeline</h3>
                
                {!selectedSessionId ? (
                  <div style={styles.emptyState}>Select a session on the left to view the path.</div>
                ) : loadingEvents ? (
                  <div style={styles.loadingWrapperSmall}>
                    <div style={styles.spinnerSmall} className="pulse"></div>
                    <p>Loading journey timeline...</p>
                  </div>
                ) : (
                  <div style={styles.timelineContent}>
                    {/* Session Meta Header */}
                    {selectedSessionEvents.length > 0 && (
                      <div style={styles.timelineMetaHeader}>
                        <div style={styles.metaHeaderItem}>
                          <Globe size={14} style={{ color: 'var(--accent-indigo)' }} />
                          <span><strong>User Agent:</strong> {selectedSessionEvents[0].userAgent.substring(0, 75)}...</span>
                        </div>
                        <div style={styles.metaHeaderItem}>
                          <Monitor size={14} style={{ color: 'var(--accent-indigo)' }} />
                          <span>
                            <strong>Resolution:</strong> {selectedSessionEvents[0].screenWidth}x{selectedSessionEvents[0].screenHeight}
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Timeline List */}
                    <div style={styles.journeyTimeline}>
                      {selectedSessionEvents.map((evt, idx) => (
                        <div key={evt._id || idx} style={styles.timelineStep}>
                          {/* Indicator Line */}
                          <div style={styles.timelineLine}></div>
                          
                          {/* Step Icon */}
                          <div style={{
                            ...styles.timelineIcon,
                            backgroundColor: evt.eventType === "page_view" ? "rgba(6, 182, 212, 0.15)" : "rgba(139, 92, 246, 0.15)",
                            borderColor: evt.eventType === "page_view" ? "var(--accent-cyan)" : "var(--accent-purple)"
                          }}>
                            {evt.eventType === "page_view" ? (
                              <Eye size={14} color="var(--accent-cyan)" />
                            ) : (
                              <MousePointer size={14} color="var(--accent-purple)" />
                            )}
                          </div>

                          {/* Step Details */}
                          <div style={styles.timelineBody}>
                            <div style={styles.timelineBodyHeader}>
                              <span style={{
                                ...styles.eventTypeLabel,
                                color: evt.eventType === "page_view" ? "var(--accent-cyan)" : "var(--accent-purple)"
                              }}>
                                {evt.eventType === "page_view" ? "PAGE VIEW" : "CLICK"}
                              </span>
                              <span style={styles.timelineTime}>{formatDate(evt.timestamp)}</span>
                            </div>

                            <div style={styles.timelineUrl}>
                              <span>🔗</span> <a href={evt.url} target="_blank" rel="noopener noreferrer" style={styles.timelineLink}>{getCleanPath(evt.url)}</a>
                            </div>

                            {evt.eventType === "click" && (
                              <div style={styles.clickDetailsBox}>
                                <div style={styles.clickMetaRow}>
                                  <span>🎯 Coordinates: <strong>({evt.clickX}, {evt.clickY})</strong></span>
                                  {evt.elementText && (
                                    <span>• Text: <strong style={{ color: '#fff' }}>"{evt.elementText}"</strong></span>
                                  )}
                                </div>
                                {evt.elementSelector && (
                                  <div style={styles.clickSelectorRow}>
                                    <span>Selector:</span>
                                    <code>{evt.elementSelector}</code>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: HEATMAP VIEW */}
          {activeTab === "heatmaps" && (
            <div style={styles.heatmapWorkspace}>
              <div className="card" style={styles.heatmapControlsCard}>
                <div style={styles.heatmapControlsContainer}>
                  <div style={styles.controlGroup}>
                    <label style={styles.controlLabel}>Select Page URL:</label>
                    <select
                      value={selectedHeatmapUrl}
                      onChange={(e) => setSelectedHeatmapUrl(e.target.value)}
                      className="form-select"
                      style={styles.urlSelect}
                      id="select-heatmap-url"
                    >
                      {heatmapUrls.map((url) => (
                        <option key={url} value={url}>{getCleanPath(url)}</option>
                      ))}
                    </select>
                  </div>

                  <div style={styles.controlGroup}>
                    <label style={styles.controlLabel}>Rendering Style:</label>
                    <div style={styles.dotToggleContainer}>
                      <button
                        onClick={() => setDotStyle("glow")}
                        style={{
                          ...styles.dotToggleBtn,
                          ...(dotStyle === "glow" ? styles.activeDotToggleBtn : {})
                        }}
                      >
                        🔥 Heat Glow
                      </button>
                      <button
                        onClick={() => setDotStyle("solid")}
                        style={{
                          ...styles.dotToggleBtn,
                          ...(dotStyle === "solid" ? styles.activeDotToggleBtn : {})
                        }}
                      >
                        📍 Solid Dots
                      </button>
                    </div>
                  </div>

                  <div style={styles.heatmapStats}>
                    <Activity size={18} color="var(--accent-purple)" />
                    <span>Total Clicks Tracked: <strong>{clickEvents.length}</strong></span>
                  </div>
                </div>
              </div>

              {/* Heatmap Interactive Visualizer */}
              <div className="card" style={styles.visualizerCard}>
                <div style={styles.visualizerHeader}>
                  <h4>Page Click Heatmap Preview</h4>
                  <p>Below is a sandboxed representation of the website layout. Coordinates from database are mapped onto the preview frame.</p>
                </div>

                <div style={styles.mockBrowserFrame}>
                  {/* Browser URL Bar Mock */}
                  <div style={styles.mockBrowserUrlBar}>
                    <div style={styles.dots}>
                      <span style={{...styles.dot, backgroundColor: '#ff5f56'}}></span>
                      <span style={{...styles.dot, backgroundColor: '#ffbd2e'}}></span>
                      <span style={{...styles.dot, backgroundColor: '#27c93f'}}></span>
                    </div>
                    <div style={styles.mockUrlField}>
                      <span>🔒</span> {selectedHeatmapUrl || "Loading..."}
                    </div>
                  </div>

                  {/* Frame Content Container */}
                  <div style={styles.frameContainer}>
                    {selectedHeatmapUrl ? (
                      <div style={styles.scaledWrapper}>
                        {/* The tracked webpage loaded inside an iframe (same origin, safe!) */}
                        <iframe
                          src={selectedHeatmapUrl}
                          style={styles.heatmapIframe}
                          title="Heatmap Page Preview"
                        />

                        {/* Interactive Click Coordinates Overlay */}
                        <div style={styles.heatmapOverlay} id="heatmap-click-overlay">
                          {clickEvents.map((click, index) => (
                            <div
                              key={index}
                              style={{
                                ...styles.heatmapDot,
                                left: `${click.clickX - 10}px`, // center the dot (dot size is 20px)
                                top: `${click.clickY - 10}px`,
                                ...(dotStyle === "glow" ? styles.glowDot : styles.solidDot)
                              }}
                              className="heatmap-dot-element"
                            >
                              {/* Hover info tooltip */}
                              <div style={styles.tooltip}>
                                <div style={{ fontWeight: 'bold', marginBottom: '2px' }}>Click Coordinates</div>
                                <div>Coords: ({click.clickX}, {click.clickY})</div>
                                {click.elementText && <div>Text: "{click.elementText}"</div>}
                                <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginTop: '4px' }}>
                                  {new Date(click.timestamp).toLocaleTimeString()}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div style={styles.emptyState}>No webpage selected.</div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

// Custom styles in Vanilla JS React objects (avoiding CSS tailwind)
const styles = {
  dashboardContainer: {
    maxWidth: "1400px",
    width: "100%",
    margin: "0 auto",
    padding: "2rem",
    display: "flex",
    flexDirection: "column",
    gap: "2rem"
  },
  metricsRow: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
    gap: "1.5rem"
  },
  metricCard: {
    display: "flex",
    flexDirection: "column",
    gap: "0.5rem"
  },
  metricHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center"
  },
  metricTitle: {
    fontSize: "0.85rem",
    fontWeight: "600",
    color: "var(--text-secondary)",
    textTransform: "uppercase",
    letterSpacing: "0.05em"
  },
  metricValue: {
    fontSize: "2.25rem",
    fontWeight: "800",
    fontFamily: "var(--font-title)",
    color: "var(--text-primary)"
  },
  metricSubtext: {
    fontSize: "0.75rem",
    color: "var(--text-muted)"
  },
  tabNavCard: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "1rem 1.5rem",
    flexWrap: "wrap",
    gap: "1rem"
  },
  tabNavLinks: {
    display: "flex",
    gap: "0.5rem"
  },
  tabButton: {
    padding: "0.6rem 1.25rem",
    borderRadius: "var(--radius-sm)",
    fontSize: "0.95rem",
    fontWeight: "600",
    color: "var(--text-secondary)",
    backgroundColor: "transparent",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: "transparent"
  },
  activeTabButton: {
    color: "var(--text-primary)",
    backgroundColor: "var(--bg-tertiary)",
    borderColor: "var(--border-color)"
  },
  refreshButton: {
    backgroundColor: "rgba(99, 102, 241, 0.1)",
    border: "1px solid rgba(99, 102, 241, 0.2)",
    color: "#a5b4fc",
    padding: "0.5rem 1rem",
    borderRadius: "var(--radius-sm)",
    fontSize: "0.85rem",
    fontWeight: "600",
    display: "flex",
    alignItems: "center",
    gap: "0.5rem"
  },
  errorBanner: {
    backgroundColor: "rgba(244, 63, 94, 0.15)",
    border: "1px solid rgba(244, 63, 94, 0.3)",
    color: "#fda4af",
    padding: "1rem 1.5rem",
    borderRadius: "var(--radius-md)",
    fontSize: "0.95rem",
    fontWeight: "500"
  },
  loadingWrapper: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: "6rem 0",
    gap: "1.5rem",
    color: "var(--text-secondary)"
  },
  loadingWrapperSmall: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: "3rem 0",
    gap: "1rem",
    color: "var(--text-secondary)"
  },
  spinner: {
    width: "40px",
    height: "40px",
    borderRadius: "50%",
    backgroundColor: "var(--accent-indigo)"
  },
  spinnerSmall: {
    width: "25px",
    height: "25px",
    borderRadius: "50%",
    backgroundColor: "var(--accent-indigo)"
  },
  listCard: {
    display: "flex",
    flexDirection: "column",
    gap: "1rem",
    maxHeight: "700px",
    overflow: "hidden"
  },
  timelineCard: {
    display: "flex",
    flexDirection: "column",
    gap: "1rem",
    minHeight: "500px",
    maxHeight: "700px",
    overflow: "hidden"
  },
  cardHeader: {
    fontSize: "1.25rem",
    fontWeight: "700",
    paddingBottom: "0.75rem",
    borderBottom: "1px solid var(--border-color)"
  },
  listContainer: {
    display: "flex",
    flexDirection: "column",
    gap: "0.75rem",
    overflowY: "auto",
    paddingRight: "0.25rem"
  },
  listItem: {
    backgroundColor: "rgba(255, 255, 255, 0.02)",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: "var(--border-color)",
    borderRadius: "var(--radius-sm)",
    padding: "1rem",
    cursor: "pointer",
    display: "flex",
    flexDirection: "column",
    gap: "0.5rem",
    transition: "var(--transition-fast)"
  },
  activeListItem: {
    borderColor: "var(--accent-indigo)",
    backgroundColor: "rgba(99, 102, 241, 0.06)",
    boxShadow: "0 0 10px rgba(99, 102, 241, 0.15)"
  },
  sessionTitleText: {
    fontSize: "0.9rem",
    fontWeight: "600",
    fontFamily: "monospace",
    color: "var(--text-primary)"
  },
  listItemHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center"
  },
  listItemMeta: {
    display: "flex",
    gap: "0.5rem",
    fontSize: "0.75rem",
    color: "var(--text-muted)"
  },
  listItemMetaCounts: {
    display: "flex",
    gap: "0.75rem",
    fontSize: "0.8rem",
    fontWeight: "500"
  },
  emptyState: {
    color: "var(--text-muted)",
    textAlign: "center",
    padding: "3rem 1rem",
    fontSize: "0.95rem"
  },
  timelineContent: {
    display: "flex",
    flexDirection: "column",
    gap: "1.25rem",
    height: "100%"
  },
  timelineMetaHeader: {
    backgroundColor: "var(--bg-secondary)",
    border: "1px solid var(--border-color)",
    borderRadius: "var(--radius-sm)",
    padding: "0.75rem 1rem",
    display: "flex",
    flexDirection: "column",
    gap: "0.4rem",
    fontSize: "0.8rem",
    color: "var(--text-secondary)"
  },
  metaHeaderItem: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem"
  },
  journeyTimeline: {
    display: "flex",
    flexDirection: "column",
    overflowY: "auto",
    paddingRight: "0.5rem",
    position: "relative"
  },
  timelineStep: {
    display: "flex",
    gap: "1.25rem",
    position: "relative",
    paddingBottom: "1.5rem"
  },
  timelineLine: {
    position: "absolute",
    left: "17px",
    top: "30px",
    bottom: 0,
    width: "2px",
    backgroundColor: "var(--border-color)",
    zIndex: 1
  },
  timelineIcon: {
    width: "36px",
    height: "36px",
    borderRadius: "50%",
    borderWidth: "1px",
    borderStyle: "solid",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 2,
    flexShrink: 0
  },
  timelineBody: {
    backgroundColor: "rgba(255, 255, 255, 0.02)",
    border: "1px solid var(--border-color)",
    borderRadius: "var(--radius-sm)",
    padding: "0.85rem 1.25rem",
    flex: 1,
    display: "flex",
    flexDirection: "column",
    gap: "0.5rem"
  },
  timelineBodyHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center"
  },
  eventTypeLabel: {
    fontSize: "0.7rem",
    fontWeight: "700",
    letterSpacing: "0.08em"
  },
  timelineTime: {
    fontSize: "0.75rem",
    color: "var(--text-muted)"
  },
  timelineUrl: {
    fontSize: "0.85rem",
    color: "var(--text-secondary)"
  },
  timelineLink: {
    color: "var(--text-primary)",
    textDecoration: "underline",
    fontWeight: "500"
  },
  clickDetailsBox: {
    backgroundColor: "var(--bg-secondary)",
    border: "1px solid var(--border-color)",
    borderRadius: "4px",
    padding: "0.5rem 0.75rem",
    display: "flex",
    flexDirection: "column",
    gap: "0.4rem",
    fontSize: "0.8rem",
    marginTop: "0.25rem"
  },
  clickMetaRow: {
    display: "flex",
    gap: "0.5rem",
    color: "var(--text-secondary)"
  },
  clickSelectorRow: {
    display: "flex",
    gap: "0.5rem",
    color: "var(--text-muted)",
    code: {
      color: "var(--accent-purple)",
      fontFamily: "monospace"
    }
  },
  heatmapWorkspace: {
    display: "flex",
    flexDirection: "column",
    gap: "1.5rem"
  },
  heatmapControlsCard: {
    padding: "1rem 1.5rem"
  },
  heatmapControlsContainer: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: "1.5rem"
  },
  controlGroup: {
    display: "flex",
    alignItems: "center",
    gap: "1rem"
  },
  controlLabel: {
    fontSize: "0.9rem",
    fontWeight: "600",
    color: "var(--text-secondary)"
  },
  urlSelect: {
    minWidth: "260px"
  },
  dotToggleContainer: {
    display: "flex",
    backgroundColor: "var(--bg-secondary)",
    border: "1px solid var(--border-color)",
    borderRadius: "var(--radius-sm)",
    padding: "0.2rem"
  },
  dotToggleBtn: {
    padding: "0.4rem 1rem",
    fontSize: "0.85rem",
    borderRadius: "4px",
    color: "var(--text-secondary)",
    fontWeight: "600"
  },
  activeDotToggleBtn: {
    backgroundColor: "var(--bg-tertiary)",
    color: "var(--text-primary)",
    boxShadow: "var(--shadow-sm)"
  },
  heatmapStats: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    backgroundColor: "rgba(139, 92, 246, 0.1)",
    border: "1px solid rgba(139, 92, 246, 0.2)",
    color: "#c7d2fe",
    padding: "0.5rem 1rem",
    borderRadius: "var(--radius-sm)",
    fontSize: "0.85rem",
    fontWeight: "600"
  },
  visualizerCard: {
    display: "flex",
    flexDirection: "column",
    gap: "1.5rem",
    overflow: "hidden"
  },
  visualizerHeader: {
    h4: {
      fontSize: "1.25rem",
      fontWeight: "700"
    },
    p: {
      fontSize: "0.85rem",
      color: "var(--text-secondary)",
      marginTop: "0.25rem"
    }
  },
  mockBrowserFrame: {
    border: "1px solid var(--border-color)",
    borderRadius: "var(--radius-lg)",
    overflow: "hidden",
    backgroundColor: "#0d111c"
  },
  mockBrowserUrlBar: {
    display: "flex",
    alignItems: "center",
    backgroundColor: "var(--bg-secondary)",
    borderBottom: "1px solid var(--border-color)",
    padding: "0.75rem 1rem",
    gap: "1.5rem"
  },
  dots: {
    display: "flex",
    gap: "0.4rem"
  },
  dot: {
    width: "12px",
    height: "12px",
    borderRadius: "50%"
  },
  mockUrlField: {
    flex: 1,
    backgroundColor: "var(--bg-primary)",
    border: "1px solid var(--border-color)",
    borderRadius: "4px",
    padding: "0.4rem 1rem",
    fontSize: "0.8rem",
    color: "var(--text-secondary)",
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    fontFamily: "monospace"
  },
  frameContainer: {
    position: "relative",
    width: "100%",
    height: "650px",
    backgroundColor: "#080c14",
    overflow: "auto"
  },
  scaledWrapper: {
    position: "relative",
    width: "1200px",
    height: "1400px",
    transform: "scale(0.85)",
    transformOrigin: "top left",
    // Adjust height on the wrapper to counter scaling spacing
    marginBottom: "-210px"
  },
  heatmapIframe: {
    width: "1200px",
    height: "100%",
    border: "none",
    pointerEvents: "none", // Prevent clicks inside the heatmap iframe, we want hover over dots
    backgroundColor: "var(--bg-primary)"
  },
  heatmapOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    zIndex: 10,
    pointerEvents: "auto" // Allow hover events on the dots
  },
  heatmapDot: {
    position: "absolute",
    width: "20px",
    height: "20px",
    borderRadius: "50%",
    cursor: "crosshair",
    zIndex: 12,
    transition: "transform var(--transition-fast)",
    ":hover": {
      transform: "scale(1.3)",
      zIndex: 20
    }
  },
  glowDot: {
    background: "radial-gradient(circle, rgba(239,68,68,1) 0%, rgba(239,68,68,0.4) 40%, rgba(239,68,68,0) 70%)",
    boxShadow: "0 0 10px rgba(239,68,68,0.6)"
  },
  solidDot: {
    backgroundColor: "#ef4444",
    border: "2px solid #ffffff",
    boxShadow: "0 2px 5px rgba(0,0,0,0.5)"
  },
  tooltip: {
    display: "none",
    position: "absolute",
    bottom: "25px",
    left: "50%",
    transform: "translateX(-50%)",
    backgroundColor: "rgba(15, 22, 38, 0.95)",
    border: "1px solid var(--accent-indigo)",
    borderRadius: "6px",
    padding: "0.5rem 0.75rem",
    color: "#fff",
    fontSize: "0.75rem",
    whiteSpace: "nowrap",
    boxShadow: "0 10px 25px rgba(0,0,0,0.5)",
    zIndex: 100,
    pointerEvents: "none"
  }
};

// Insert stylesheet code dynamically for tooltips and hover effects on heatmap overlay
if (typeof document !== "undefined") {
  const styleElement = document.createElement("style");
  styleElement.textContent = `
    .heatmap-dot-element {
      position: absolute;
    }
    .heatmap-dot-element:hover {
      transform: scale(1.4);
      z-index: 1000 !important;
    }
    .heatmap-dot-element:hover div {
      display: block !important;
    }
  `;
  document.head.appendChild(styleElement);
}
