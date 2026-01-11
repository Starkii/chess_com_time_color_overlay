# Quick Reference Card

## Installation
1. Install [Tampermonkey](https://www.tampermonkey.net/)
2. Copy `chess-clock-color.user.js` into Tampermonkey
3. Play on Chess.com!

## How It Works
- **No overlay** = Time is fine / early game
- **Light yellow** = Time getting tight or falling behind
- **Orange** = Significant time pressure
- **Red** = Critical time pressure
- **Pulsing red** = Emergency (< 10-20 seconds)

**Note**: The overlay maintains constant low opacity (20%) while the **color changes** to indicate pressure. This ensures you can always see the board clearly.

## Quick Config Changes

### Make it MORE visible
```javascript
constantOpacity: 0.3,       // More visible (default is 0.2)
```

### Make it LESS visible
```javascript
constantOpacity: 0.15,      // More subtle
```

### Change to green → red gradient
```javascript
colorGradient: {
    safe: { r: 200, g: 255, b: 200 },   // Light green
    caution: { r: 255, g: 255, b: 0 },  // Yellow
    warning: { r: 255, g: 200, b: 0 },  // Orange
    critical: { r: 255, g: 100, b: 0 }, // Red-orange
    emergency: { r: 255, g: 0, b: 0 }   // Red
}
```

### Disable pulsing
```javascript
pulse: {
    enabled: false
}
```

## Algorithms at a Glance

| Algorithm | When to Use |
|-----------|-------------|
| `adaptive` (default) | Smart context-aware behavior, minimal distraction |
| `weighted` | Balanced play, customize factor weights |
| `exponential` | Want dramatic feedback when low |
| `zones` | Prefer clear threshold levels |

## Troubleshooting

| Problem | Solution |
|---------|----------|
| Not working | Enable script in Tampermonkey, refresh page |
| Too visible | Lower `constantOpacity` to 0.15 |
| Not visible enough | Raise `constantOpacity` to 0.25-0.3 |
| Wrong player | Enable `debug: true`, check console |
| Shows too early | Use `adaptive` algorithm (default) |

## Support

- Check browser console (F12) for errors
- Enable `debug: true` in CONFIG for detailed logs
- Verify you're in a live game (not daily chess)
