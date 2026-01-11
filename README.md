# Chess Clock Color

A userscript for Chess.com that creates a visual time pressure indicator with a translucent red overlay.

## Project Overview

This userscript enhances the chess.com playing experience by providing a visual indicator that goes from transparent to red as your time situation becomes more critical. The overlay intensity is calculated based on multiple factors to accurately reflect time pressure.

## Requirements & Design Decisions

### Implementation Type
**Decision**: Userscript (requires Tampermonkey/Greasemonkey/Violentmonkey)

### Overlay Behavior
- **Placement**: Covers the playing surface (entire page coverage is acceptable)
- **Appearance**: Translucent overlay with color progression from transparent → yellow → orange → red
- **Opacity**: Constant at 20% (configurable) - color changes indicate pressure, not opacity
- **Activation**: Only appears when time becomes problematic (not always visible)
- **Animation**: Solid gradient normally; pulses when critically low on time
  - Bullet games: Pulse when < 10 seconds
  - Blitz/Rapid games: Pulse when < 20 seconds

### Game Mode Support
- **Supported**: All live games with active clocks (bullet, blitz, rapid)
- **Excluded**: Daily games (no clock pressure)

## Time Pressure Algorithms

The script supports multiple configurable algorithms for calculating overlay intensity (which determines color, not opacity):

### Algorithm 1: Weighted Multi-Factor
Combines three factors with configurable weights:
- **Absolute Time**: Raw seconds remaining
- **Percentage Time**: Your time as percentage of starting time
- **Relative Time**: Time difference between you and opponent

**Formula**: 
```
intensity = (w1 × absoluteFactor) + (w2 × percentageFactor) + (w3 × relativeFactor)
```

**Default Weights**: w1=0.4, w2=0.3, w3=0.3
- Emphasizes absolute time (40%) as primary indicator
- Considers depletion rate (30%) for context
- Factors in opponent advantage (30%) for competitive pressure

### Algorithm 2: Exponential Urgency
Time pressure increases exponentially as time decreases, creating more dramatic visual feedback in critical moments.

**Formula**:
```
intensity = 1 - e^(-k × pressureScore)
```
Where k is a configurable steepness factor (default: 0.5)

### Algorithm 3: Zone-Based Thresholds
Defines discrete urgency zones with smooth transitions:
- **Zone 1 (Safe)**: > 2 minutes - No overlay
- **Zone 2 (Caution)**: 1-2 minutes - Yellow
- **Zone 3 (Warning)**: 30-60 seconds - Orange
- **Zone 4 (Critical)**: 10-30 seconds - Red-orange
- **Zone 5 (Emergency)**: < 10 seconds - Full red + pulse

Thresholds adjust based on time control type.

### Algorithm 4: Adaptive Pressure (Default) ✓
Adjusts calculation based on sophisticated time analysis with smart threshold rules:

**Rules**:
1. **Bullet special case**: If time < 10s AND opponent has > 15s → immediate red overlay
   - Intensity: 0.75-1.0 (red-orange to full red)
   - Ensures you're alerted when critically behind in bullet
2. **> 10% time remaining**: Only shows overlay if time differential > 20%
   - Prevents distraction in early game unless significantly behind
3. **75-120 seconds**: Shows based on time differential > 20%
   - Balanced between absolute time and competitive position
4. **< 75 seconds**: Combines absolute time (60%) and differential (40%)
   - Increasingly focused on raw time remaining
   - Guaranteed to reach full red at time = 0

**Advantages**:
- Minimal distraction early in the game
- Critical alert for bullet endgames when behind
- Alerts when falling behind on time
- Smooth progression to maximum urgency as clock runs out
- Always reaches same final color (full red) at time = 0

## Configuration Options

All algorithms support these configurable parameters:
- **Constant Opacity**: Fixed overlay transparency (default: 0.2 / 20%) - low enough to see the board clearly
- **Color Gradient**: Customizable color stops for intensity levels (transparent → yellow → orange → red)
- **Threshold Mode**: When to show overlay (default: "auto")
- **Time Control Multipliers**: Adjust sensitivity per game type
- **Pulse Settings**: Speed and intensity of critical time pulsing
- **Algorithm Selection**: Choose preferred calculation method

### Color Progression

Instead of changing opacity, the overlay changes color to indicate time pressure:
- **Intensity 0.0-0.2**: Transparent to light yellow (barely visible)
- **Intensity 0.2-0.5**: Yellow to orange (caution)
- **Intensity 0.5-0.75**: Orange to red-orange (warning)
- **Intensity 0.75-1.0**: Red-orange to full red (critical/emergency)

This ensures you can always see the board clearly while still receiving clear visual feedback.

## Technical Specifications

### Time Data Sources
- Uses Chess.com's DOM elements for clock values (validated January 2026)
- **Player clock**: `.clock-bottom .clock-time-monospace`
- **Opponent clock**: `.clock-top .clock-time-monospace`
- **Turn indicator**: `.clock-player-turn` class on active player's clock component
- Monitors both player and opponent clocks
- Detects game type from page context

### Performance
- Checks time every 100ms during active games
- Pauses monitoring when game is not in progress
- Minimal DOM manipulation (single overlay element)

### Compatibility
- Works with Chess.com's current interface (2026)
- Compatible with major userscript managers
- No external dependencies

## Quick Start

1. **Install**: Follow the [Installation Guide](INSTALL.md)
2. **Configure**: Customize behavior using the [Configuration Guide](CONFIGURATION.md)
3. **Play**: Start a live game on Chess.com and watch for the overlay

## Files in This Project

- **chess-clock-color.user.js** - Main userscript file
- **README.md** - This file (project overview and decisions)
- **INSTALL.md** - Installation instructions
- **CONFIGURATION.md** - Detailed configuration guide
- **AGENTS.md** - AI development guidelines

## Design Decisions & Assumptions

### Questions & Answers

**Q: When should the overlay appear?**  
A: Only when time becomes problematic (not always visible). The threshold varies by algorithm but generally when you have less than 2 minutes or are significantly behind your opponent.

**Q: What game types are supported?**  
A: All live games with clocks (bullet, blitz, rapid). Daily games are excluded as they don't have time pressure.

**Q: How is time pressure calculated?**  
A: Four configurable algorithms available (Adaptive is default):
1. **Weighted Multi-Factor** - Combines absolute time, percentage used, and time difference
2. **Exponential Urgency** - Dramatic increase as time gets critical
3. **Zone-Based** - Clear threshold levels (safe, caution, warning, critical, emergency)
4. **Adaptive** (default) - Smart thresholds based on game phase with differential awareness

**Q: Why does the color change instead of opacity?**  
A: Changing color (transparent → yellow → orange → red) provides clear feedback while maintaining board visibility. A constant low opacity (20%) ensures you can always see the pieces and board clearly, even in maximum time pressure.

**Q: When does the overlay pulse?**  
A: When critically low on time (< 10s for bullet, < 20s for blitz/rapid) if pulse is enabled.

**Q: Where does the overlay appear?**  
A: Covers the entire page as a translucent layer with pointer-events disabled (doesn't block interaction).

**Q: How can I customize it?**  
A: Edit the CONFIG object at the top of the script. See [CONFIGURATION.md](CONFIGURATION.md) for details.

### Default Configuration Rationale

- **Algorithm**: Adaptive chosen as default for smart, context-aware behavior
- **Constant Opacity**: 20% maintains board visibility while providing clear color feedback
- **Color Gradient**: Yellow → orange → red provides intuitive urgency progression
- **Update Interval**: 100ms balances responsiveness with performance
- **Pulse Thresholds**: Different for bullet (10s) vs blitz (20s) to match urgency levels
- **Intensity at Time=0**: Always reaches full red (1.0 intensity) ensuring consistent maximum warning

### Known Limitations

- Depends on Chess.com's DOM structure (may break if they redesign)
- Cannot distinguish between your clock and opponent's if HTML structure changes significantly
- Update interval of 100ms means very slight delay in overlay updates
- Does not work for correspondence/daily games (by design)

## Future Enhancements (Potential)

- Auto-detect which clock is yours more reliably
- Add sound alerts at critical thresholds
- Per-time-control configuration profiles
- Visual positioning options (border-only mode)
- Integration with Chess.com's themes
- Statistics tracking (time management analytics)