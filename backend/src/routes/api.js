const express = require('express');
const router = express.Router();
const Event = require('../models/Event');

// 1. Receive and store events (Supports single event or array of events for batching)
router.post('/events', async (req, res) => {
  try {
    const payload = req.body;
    
    // Normalise to array if single object sent
    const eventsToInsert = Array.isArray(payload) ? payload : [payload];
    
    // Map tracking names to schema names if necessary
    const formattedEvents = eventsToInsert.map(evt => ({
      sessionId: evt.sessionId || evt.session_id,
      eventType: evt.eventType || evt.event_type,
      url: evt.url || evt.page_url,
      timestamp: evt.timestamp ? new Date(evt.timestamp) : new Date(),
      clickX: evt.clickX !== undefined ? evt.clickX : (evt.click_x !== undefined ? evt.click_x : null),
      clickY: evt.clickY !== undefined ? evt.clickY : (evt.click_y !== undefined ? evt.click_y : null),
      screenWidth: evt.screenWidth || evt.screen_width || null,
      screenHeight: evt.screenHeight || evt.screen_height || null,
      userAgent: evt.userAgent || req.headers['user-agent'] || '',
      elementSelector: evt.elementSelector || evt.element_selector || '',
      elementText: evt.elementText || evt.element_text || ''
    }));

    // Filter out invalid events (must have sessionId, eventType, and url)
    const validEvents = formattedEvents.filter(evt => evt.sessionId && evt.eventType && evt.url);

    if (validEvents.length === 0) {
      return res.status(400).json({ error: 'No valid events found in payload' });
    }

    const savedEvents = await Event.insertMany(validEvents);
    res.status(201).json({ success: true, count: savedEvents.length });
  } catch (error) {
    console.error('Error saving events:', error);
    res.status(500).json({ error: 'Internal server error saving events' });
  }
});

// 2. Fetch list of sessions with event counts and times
router.get('/sessions', async (req, res) => {
  try {
    const sessions = await Event.aggregate([
      {
        $group: {
          _id: "$sessionId",
          totalEvents: { $sum: 1 },
          pageViewsCount: {
            $sum: { $cond: [{ $eq: ["$eventType", "page_view"] }, 1, 0] }
          },
          clicksCount: {
            $sum: { $cond: [{ $eq: ["$eventType", "click"] }, 1, 0] }
          },
          startedAt: { $min: "$timestamp" },
          updatedAt: { $max: "$timestamp" }
        }
      },
      {
        $project: {
          _id: 0,
          sessionId: "$_id",
          totalEvents: 1,
          pageViewsCount: 1,
          clicksCount: 1,
          startedAt: 1,
          updatedAt: 1,
          durationMs: { $subtract: ["$updatedAt", "$startedAt"] }
        }
      },
      { $sort: { updatedAt: -1 } }
    ]);

    res.json(sessions);
  } catch (error) {
    console.error('Error fetching sessions:', error);
    res.status(500).json({ error: 'Internal server error fetching sessions' });
  }
});

// 3. Fetch all events for a specific session sorted by time
router.get('/sessions/:sessionId/events', async (req, res) => {
  try {
    const { sessionId } = req.params;
    const events = await Event.find({ sessionId }).sort({ timestamp: 1 });
    res.json(events);
  } catch (error) {
    console.error('Error fetching session events:', error);
    res.status(500).json({ error: 'Internal server error fetching events' });
  }
});

// 4. Fetch click data for a page (for heatmap view)
router.get('/heatmap', async (req, res) => {
  try {
    const { url } = req.query;
    
    if (!url) {
      return res.status(400).json({ error: 'URL parameter is required' });
    }

    // Query for clicks matches exact URL
    const clicks = await Event.find({
      url: url,
      eventType: 'click',
      clickX: { $ne: null },
      clickY: { $ne: null }
    }).select('clickX clickY screenWidth screenHeight elementSelector elementText timestamp');

    res.json(clicks);
  } catch (error) {
    console.error('Error fetching heatmap data:', error);
    res.status(500).json({ error: 'Internal server error fetching heatmap data' });
  }
});

module.exports = router;
