# Installation Guide

## Prerequisites

You need a userscript manager extension installed in your browser:
- **Tampermonkey** (recommended) - [Chrome](https://chrome.google.com/webstore/detail/tampermonkey/dhdgffkkebhmkfjojejmpbldmpobfkfo) | [Firefox](https://addons.mozilla.org/en-US/firefox/addon/tampermonkey/)
- **Violentmonkey** - [Chrome](https://chrome.google.com/webstore/detail/violentmonkey/jinjaccalgkegednnccohejagnlnfdag) | [Firefox](https://addons.mozilla.org/en-US/firefox/addon/violentmonkey/)
- **Greasemonkey** (Firefox only) - [Firefox](https://addons.mozilla.org/en-US/firefox/addon/greasemonkey/)

## Installation Steps

1. **Install a userscript manager** (if you haven't already)
   - Click the link above for your browser and userscript manager of choice
   - Click "Add to Chrome/Firefox"

2. **Install the Chess Clock Color script**
   - Open `chess-clock-color.user.js` in a text editor
   - Copy all the contents
   - Click on your userscript manager icon in the browser toolbar
   - Select "Create a new script" or "Dashboard" → "+" button
   - Paste the copied code
   - Save (Ctrl+S or File → Save)

3. **Verify installation**
   - Go to [Chess.com](https://www.chess.com)
   - Start a live game (bullet, blitz, or rapid)
   - The overlay should appear when your time becomes problematic

## Quick Test

To verify the script is working:
1. Start a bullet game (1 minute)
2. Let your time run down to about 30 seconds
3. You should see a red overlay gradually appearing
4. Below 10 seconds, the overlay should start pulsing

## Troubleshooting

### Script not working
- Check that the userscript manager is enabled
- Verify the script is enabled in your userscript manager dashboard
- Refresh the Chess.com page
- Check browser console (F12) for errors

### Overlay not appearing
- Make sure you're in a live game (not daily chess)
- Ensure your time is actually low (try < 1 minute)
- Enable debug mode (see Configuration Guide)

### Wrong clock being monitored
- Chess.com's HTML structure may have changed
- Open an issue with your browser console logs
