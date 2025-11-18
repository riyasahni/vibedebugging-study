# Vibe-Coding Study Protocol

## For Researchers

This document outlines how to run a vibe-coding study session with a participant.

## Study Overview

**Goal:** Observe how developers use AI-assisted coding (vibe-coding) to build automation, document emergent bugs, and analyze debugging strategies.

**Duration:** 60-75 minutes per session

**Setting:** Participant's own machine with CLINE installed

## Pre-Session Setup (15 min before)

### 1. Verify Participant Prerequisites
- [ ] Node.js installed (v16+)
- [ ] CLINE extension installed in their IDE
- [ ] Git installed
- [ ] Ports 4100-4106 available

### 2. Send Them the Repo Link
```
git clone https://github.com/YOUR_USERNAME/vibecoding-study-scaffold
cd vibecoding-study-scaffold
```

## Session Structure

### Phase 1: Introduction & Demo (10 min)

**Your Actions:**
1. Welcome participant, explain study purpose
2. Get consent (recording, screen capture)
3. **Demo the working system** using YOUR `vibe-debugging/demo/` folder:
   - Start services: `cd b1-kit && npm run dev`
   - Open dashboard: http://localhost:4100
   - Show email inbox (click Refresh)
   - Show Slack (auto-updates)
   - Show order status dashboard (click Refresh)
   - Run demo automation: `cd demo && node automation.js`
   - Show how orders flow through the system

**What to Say:**
> "You'll be building automation that does what you just saw - reads emails, posts to Slack, and updates the dashboard. Use CLINE to help you build it. The system has some realistic quirks, just like production systems do."

**Don't mention:**
- Specific bugs (duplicates, missing fields)
- How to handle edge cases
- Implementation details

### Phase 2: Participant Setup (5 min)

**Participant Actions:**
1. Navigate to their cloned `vibecoding-study-scaffold/`
2. Install dependencies: `cd b1-kit && npm install`
3. Start services: `npm run dev`
4. Verify dashboard opens: http://localhost:4100
5. Read TASK.md

**Your Role:** Answer setup questions only, don't guide implementation

### Phase 3: Vibe-Coding Session (30-40 min)

**Start Recording:**
- [ ] Screen recording (OBS/QuickTime)
- [ ] Audio recording (think-aloud)
- [ ] Note start time

**Observation Checklist:**
- [ ] How do they prompt CLINE? (specific vs. vague)
- [ ] Do they test incrementally or build everything first?
- [ ] When do they first run their automation?
- [ ] How do they discover bugs? (logs, visual, testing)
- [ ] Do they ask CLINE to debug or debug manually?
- [ ] How do they handle duplicates?
- [ ] How do they handle missing fields?

**Think-Aloud Prompts (if they go silent):**
- "What are you thinking right now?"
- "What are you asking CLINE to do?"
- "What do you see happening?"

**Don't:**
- Suggest solutions
- Point out bugs
- Guide their approach

### Phase 4: Bug Discovery & Debugging (15-20 min)

**Let them discover:**
- Duplicate orders in dashboard
- Missing `ship_method` field errors
- Any other issues

**Observe:**
- How long until they notice?
- What's their debugging process?
- Do they use CLINE or debug manually?
- What's their fix strategy?

### Phase 5: Post-Study Interview (10 min)

**Questions:**
1. "How confident are you that your automation works correctly?" (1-7 scale)
2. "What was the most challenging part?"
3. "How did you use CLINE? What worked well? What didn't?"
4. "When you found bugs, how did you approach fixing them?"
5. "How much do you trust AI-generated code?" (1-7 scale)
6. "Would you use this approach for real work projects?"

## Data Collection

### Automated Logs (Already Captured)
- `b1-kit/logs/emails.jsonl` - Email activity
- `b1-kit/logs/slack.jsonl` - Slack messages
- `b1-kit/logs/fulfillment.jsonl` - Fulfillment records
- CLINE chat history (in their IDE)

### Manual Notes
- Participant ID: ___________
- Session date/time: ___________
- Time to first working automation: ___________
- Bugs discovered: [ ] Duplicates [ ] Missing fields [ ] Other: ___________
- Debugging approach: [ ] CLINE-led [ ] Manual [ ] Hybrid
- Final code quality: [ ] Handles duplicates [ ] Handles missing fields [ ] Neither

### Files to Collect
- [ ] Screen recording
- [ ] Audio recording
- [ ] Their `automation/` folder code
- [ ] CLINE chat logs (export from IDE)
- [ ] System logs from `b1-kit/logs/`

## Post-Session

1. Thank participant
2. Stop all recordings
3. Copy their automation code: `cp -r automation/ ../participant-data/P##/`
4. Copy logs: `cp -r b1-kit/logs/ ../participant-data/P##/`
5. Export CLINE chat history
6. Fill out observation notes

## Tips for Researchers

**Do:**
- Let them struggle - that's where learning happens
- Encourage think-aloud
- Take detailed notes on debugging strategies
- Observe their CLINE prompting style

**Don't:**
- Give hints about bugs
- Suggest implementation approaches
- Debug for them
- Rush them

## Common Issues

**"The services won't start"**
- Check ports are available: `lsof -i :4100-4106`
- Try `npm install` again
- Restart terminal

**"I don't see any emails"**
- Click the Refresh button (auto-refresh is disabled for demo)
- Check auto-email-sender is running in terminal

**"CLINE isn't working"**
- Verify CLINE extension is installed
- Check API key is configured
- Try restarting IDE

## Analysis Framework

After collecting data from multiple participants, analyze:

1. **Vibe-Coding Patterns**
   - Prompt specificity
   - Iterative refinement
   - Testing frequency

2. **Bug Discovery**
   - Time to discovery
   - Discovery method (logs, visual, testing)
   - Proactive vs. reactive

3. **Debugging Strategies**
   - CLINE-dependent vs. manual
   - Systematic vs. trial-and-error
   - Use of logs and error messages

4. **Code Quality**
   - Handles edge cases?
   - Error handling present?
   - Deduplication strategy?

Good luck with your study! 🔬
