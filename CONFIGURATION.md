# Configuration Guide

The userscript is highly configurable. Edit the `CONFIG` object at the top of the script to customize behavior.

## Algorithm Selection

Change which algorithm calculates time pressure:

```javascript
algorithm: 'adaptive',  // Options: 'weighted', 'exponential', 'zones', 'adaptive' (default)
```

### Algorithm Comparison

| Algorithm | Best For | Characteristics |
|-----------|----------|-----------------||
| **adaptive** (default) | Smart, context-aware play | Minimal distraction early game, alerts on differential, smooth progression |
| **weighted** | Balanced, general use | Smooth gradient based on multiple factors |
| **exponential** | Dramatic feedback | More intense as time gets critical |
| **zones** | Clear thresholds | Discrete urgency levels |

## Overlay Appearance

### Opacity Settings
```javascript
constantOpacity: 0.2,   // Fixed overlay opacity (0-1)
                        // 0.15 = very subtle, 0.2 = moderate (default), 0.3 = stronger
                        // Note: Color changes indicate pressure, not opacity
minOpacity: 0.0,        // Minimum opacity before hiding
```

**Important**: Unlike typical overlays, this uses a **constant opacity** while the **color changes** from transparent/yellow through orange to red. This ensures you can always see the board clearly.

### Color Gradient Settings
```javascript
colorGradient: {
    safe: { r: 255, g: 255, b: 200 },      // Very light yellow (barely visible)
    caution: { r: 255, g: 255, b: 0 },     // Yellow
    warning: { r: 255, g: 165, b: 0 },     // Orange
    critical: { r: 255, g: 69, b: 0 },     // Red-orange
    emergency: { r: 255, g: 0, b: 0 }      // Full red
}
```

**Color progression**:
- Intensity 0.0-0.2: safe → caution (transparent to yellow)
- Intensity 0.2-0.5: caution → warning (yellow to orange)
- Intensity 0.5-0.75: warning → critical (orange to red-orange)
- Intensity 0.75-1.0: critical → emergency (red-orange to full red)

Common color presets:
- **Cool tones**: Replace red with blue `{ r: 0, g: 0, b: 255 }`
- **Green to red**: Start with `{ r: 0, g: 255, b: 0 }` for safe
- **Purple theme**: Use `{ r: 128, g: 0, b: 128 }` for emergency

## Algorithm-Specific Settings

### Weighted Algorithm
```javascript
weights: {
    absolute: 0.4,      // Weight for raw seconds remaining
    percentage: 0.3,    // Weight for % of starting time used
    relative: 0.3       // Weight for time diff vs opponent
}
```

Recommended presets:
- **Aggressive** (more sensitive): `{absolute: 0.5, percentage: 0.3, relative: 0.2}`
- **Conservative** (less sensitive): `{absolute: 0.3, percentage: 0.3, relative: 0.4}`
- **Competitive** (focus on opponent): `{absolute: 0.3, percentage: 0.2, relative: 0.5}`

### Exponential Algorithm
```javascript
exponentialSteepness: 0.5,  // Controls curve steepness
                            // 0.3 = gradual, 0.5 = moderate, 0.8 = steep
```

### Zone-Based Algorithm
```javascript
zones: {
    safe: 120,          // Safe zone threshold (seconds)
    caution: 60,        // Caution zone threshold
    warning: 30,        // Warning zone threshold
    critical: 10        // Critical zone threshold
}
```

Adjust for different time controls:
- **Bullet presets**: `{safe: 45, caution: 30, warning: 15, critical: 5}`
- **Rapid presets**: `{safe: 300, caution: 120, warning: 60, critical: 20}`

### Adaptive Algorithm (Default)

The adaptive algorithm uses sophisticated time-based rules. There are no configuration weights for this algorithm as it follows specific logic:

**Behavior**:
- **> 10% time**: Only shows overlay if time differential > 20%
- **75-120 seconds**: Shows based on 20% differential threshold
- **< 75 seconds**: Combines absolute time (60%) and differential (40%)
- **At time = 0**: Always reaches full red (intensity = 1.0)

No additional configuration needed - the algorithm adapts automatically based on game state.

## Pulse Settings

Control the pulsing effect for critical time:

```javascript
pulse: {
    enabled: true,           // Enable/disable pulsing
    bulletThreshold: 10,     // Pulse below 10s in bullet
    blitzThreshold: 20,      // Pulse below 20s in blitz/rapid
    speed: 1.5,              // Pulse cycle duration (seconds)
                             // 1.0 = fast, 2.0 = slow
    intensityMultiplier: 1.3 // Opacity boost during pulse
                             // 1.2 = subtle, 1.5 = dramatic
}
```

**Note**: Pulsing works by briefly increasing opacity and shifting to a slightly more intense color in the gradient.

## Performance Settings

```javascript
updateInterval: 100,    // Check time every N milliseconds
                        // 100 = smooth, 200 = good balance, 500 = minimal CPU
```

## Debug Mode

Enable detailed logging to browser console:

```javascript
debug: true
```

Access logs:
1. Press F12 to open browser console
2. Look for messages prefixed with `[Chess Clock Color]`
3. Useful for troubleshooting clock detection issues

## Example Configurations

### Subtle & Smooth (Very Low Visibility)
```javascript
const CONFIG = {
    algorithm: 'adaptive',
    constantOpacity: 0.15,  // Very subtle
    colorGradient: {
        safe: { r: 255, g: 255, b: 220 },
        caution: { r: 255, g: 255, b: 100 },
        warning: { r: 255, g: 200, b: 0 },
        critical: { r: 255, g: 100, b: 0 },
        emergency: { r: 255, g: 50, b: 50 }  // Slightly muted red
    },
    pulse: {
        enabled: true,
        speed: 2.0,
        intensityMultiplier: 1.2
    }
};
```

### High Visibility (More Obvious)
```javascript
const CONFIG = {
    algorithm: 'adaptive',
    constantOpacity: 0.3,   // More visible
    colorGradient: {
        safe: { r: 255, g: 255, b: 150 },
        caution: { r: 255, g: 255, b: 0 },
        warning: { r: 255, g: 165, b: 0 },
        critical: { r: 255, g: 69, b: 0 },
        emergency: { r: 255, g: 0, b: 0 }
    },
    pulse: {
        enabled: true,
        speed: 1.0,
        intensityMultiplier: 1.5
    }
};
```

### Green to Red Gradient
```javascript
const CONFIG = {
    algorithm: 'adaptive',
    constantOpacity: 0.2,
    colorGradient: {
        safe: { r: 200, g: 255, b: 200 },   // Light green
        caution: { r: 255, g: 255, b: 0 },  // Yellow
        warning: { r: 255, g: 200, b: 0 },  // Yellow-orange
        critical: { r: 255, g: 100, b: 0 }, // Orange-red
        emergency: { r: 255, g: 0, b: 0 }   // Red
    }
};
```

### Competitive Focus (Using Weighted Algorithm)
```javascript
const CONFIG = {
    algorithm: 'weighted',  // Switch to weighted for custom weights
    constantOpacity: 0.2,
    weights: {
        absolute: 0.2,
        percentage: 0.2,
        relative: 0.6  // Heavy weight on opponent advantage
    }
};
```

## Applying Changes

After editing the configuration:
1. Save the script in your userscript manager
2. Refresh Chess.com
3. Start a new game to test changes
