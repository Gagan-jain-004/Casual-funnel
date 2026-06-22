(function() {
  // Config
  const BACKEND_URL = 'http://localhost:5000/api/events';
  const SESSION_KEY = 'cf_session_id';
  const EXPIRY_KEY = 'cf_session_expiry';
  const SESSION_DURATION = 30 * 60 * 1000; // 30 minutes in milliseconds

  // Generate a random unique session ID
  function generateSessionId() {
    return 'cf_sess_' + Math.random().toString(36).substring(2, 10) + Date.now().toString(36);
  }

  // Get or refresh the session ID
  function getOrUpdateSession() {
    const now = Date.now();
    let sessionId = localStorage.getItem(SESSION_KEY);
    let expiry = localStorage.getItem(EXPIRY_KEY);

    if (!sessionId || !expiry || now > parseInt(expiry, 10)) {
      // Create new session
      sessionId = generateSessionId();
      localStorage.setItem(SESSION_KEY, sessionId);
      console.log('[CF Tracker] Initialized new session:', sessionId);
    }
    
    // Refresh expiry
    localStorage.setItem(EXPIRY_KEY, (now + SESSION_DURATION).toString());
    return sessionId;
  }

  // Generate CSS selector for clicked element
  function getCssSelector(el) {
    if (!el || el.nodeType !== Node.ELEMENT_NODE) return '';
    const path = [];
    let current = el;
    
    // Bubble up to body/html or unique ID
    while (current && current.nodeType === Node.ELEMENT_NODE) {
      let selector = current.nodeName.toLowerCase();
      if (current.id) {
        selector += '#' + current.id;
        path.unshift(selector);
        break; // Unique ID, terminate path
      } else {
        // Add class list if exists
        if (current.className && typeof current.className === 'string') {
          const classes = current.className.trim().split(/\s+/).filter(c => c && !c.startsWith('hover:') && !c.startsWith('focus:'));
          if (classes.length > 0) {
            selector += '.' + classes.slice(0, 3).join('.'); // Limit classes to avoid bloat
          }
        }
        
        // Sibling indexing
        let sibling = current;
        let index = 1;
        while (sibling = sibling.previousElementSibling) {
          if (sibling.nodeName.toLowerCase() === current.nodeName.toLowerCase()) {
            index++;
          }
        }
        if (index > 1) {
          selector += `:nth-of-type(${index})`;
        }
      }
      path.unshift(selector);
      current = current.parentElement;
    }
    return path.join(' > ');
  }

  // Send data to backend API
  function sendEvent(eventType, extraDetails = {}) {
    const sessionId = getOrUpdateSession();
    
    const payload = {
      sessionId: sessionId,
      eventType: eventType,
      url: window.location.href,
      timestamp: new Date().toISOString(),
      screenWidth: window.innerWidth || document.documentElement.clientWidth,
      screenHeight: window.innerHeight || document.documentElement.clientHeight,
      userAgent: navigator.userAgent,
      ...extraDetails
    };

    // Use fetch with keepalive as primary transport (better than beacon for JSON headers)
    fetch(BACKEND_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload),
      keepalive: true,
      mode: 'cors'
    }).catch(err => {
      console.warn('[CF Tracker] Failed to send event:', err);
    });
  }

  // Avoid duplicate page view logs (e.g. loading and immediate pushState)
  let lastTrackedUrl = null;

  function trackPageView() {
    const currentUrl = window.location.href;
    if (lastTrackedUrl === currentUrl) return;
    lastTrackedUrl = currentUrl;
    
    sendEvent('page_view');
  }

  // Hook into SPA history transitions
  function patchHistory() {
    const originalPushState = history.pushState;
    if (originalPushState) {
      history.pushState = function() {
        originalPushState.apply(this, arguments);
        setTimeout(trackPageView, 50); // slight delay to allow DOM updates
      };
    }

    const originalReplaceState = history.replaceState;
    if (originalReplaceState) {
      history.replaceState = function() {
        originalReplaceState.apply(this, arguments);
        setTimeout(trackPageView, 50);
      };
    }

    window.addEventListener('popstate', trackPageView);
  }

  // Global click tracker
  function setupClickTracking() {
    document.addEventListener('click', function(e) {
      // Get click position relative to document top-left
      const clickX = e.pageX;
      const clickY = e.pageY;
      
      const target = e.target;
      const selector = getCssSelector(target);
      const text = target.innerText ? target.innerText.trim().substring(0, 50) : '';

      sendEvent('click', {
        clickX: clickX,
        clickY: clickY,
        elementSelector: selector,
        elementText: text
      });
    }, true); // useCapture to catch clicks on nested components
  }

  // Initialization
  function init() {
    getOrUpdateSession();
    trackPageView();
    patchHistory();
    setupClickTracking();
    console.log('[CF Tracker] Tracking script active.');
  }

  // Run immediately or on load
  if (document.readyState === 'complete' || document.readyState === 'interactive') {
    init();
  } else {
    window.addEventListener('DOMContentLoaded', init);
  }
})();
