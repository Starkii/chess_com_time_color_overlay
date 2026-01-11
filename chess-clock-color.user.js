// ==UserScript==
// @name         Chess.com Clock Color Overlay
// @namespace    http://tampermonkey.net/
// @version      1.0.0
// @description  Visual time pressure indicator for Chess.com with configurable algorithms
// @author       You
// @match        https://www.chess.com/game/live*
// @match        https://www.chess.com/play/online*
// @grant        none
// @run-at       document-idle
// ==/UserScript==

(function() {
    'use strict';

    // ============================================================================
    // CONFIGURATION
    // ============================================================================
    
    const CONFIG = {
        // Algorithm selection: 'weighted', 'exponential', 'zones', 'adaptive'
        algorithm: 'adaptive',
        
        // Overlay appearance
        constantOpacity: 0.2,     // Fixed overlay opacity (0-1) - color changes, not opacity
        minOpacity: 0.0,          // Minimum opacity before hiding
        
        // Color gradient settings (intensity determines color, not opacity)
        colorGradient: {
            safe: { r: 255, g: 255, b: 200 },      // Very light yellow (barely visible)
            caution: { r: 255, g: 255, b: 0 },     // Yellow
            warning: { r: 255, g: 165, b: 0 },     // Orange
            critical: { r: 255, g: 69, b: 0 },     // Red-orange
            emergency: { r: 255, g: 0, b: 0 }      // Full red
        },
        
        // Weighted algorithm settings
        weights: {
            absolute: 0.4,        // Weight for absolute time remaining
            percentage: 0.3,      // Weight for time percentage
            relative: 0.3         // Weight for time difference with opponent
        },
        
        // Exponential algorithm settings
        exponentialSteepness: 0.5,
        
        // Zone thresholds (in seconds)
        zones: {
            safe: 120,            // > 2 minutes
            caution: 60,          // 1-2 minutes
            warning: 30,          // 30-60 seconds
            critical: 10          // 10-30 seconds
        },
        
        // Pulse settings for critical time
        pulse: {
            enabled: true,
            bulletThreshold: 10,   // Pulse below 10s in bullet
            blitzThreshold: 20,    // Pulse below 20s in blitz/rapid
            speed: 1.5,            // Pulse cycle duration (seconds)
            intensityMultiplier: 1.3 // Opacity multiplier during pulse
        },
        
        // Performance settings
        updateInterval: 100,       // Check time every 100ms
        
        // Debug mode
        debug: false
    };

    // ============================================================================
    // STATE MANAGEMENT
    // ============================================================================
    
    let overlay = null;
    let updateTimer = null;
    let gameType = 'blitz';  // bullet, blitz, rapid
    let isMyTurn = false;
    
    // ============================================================================
    // UTILITY FUNCTIONS
    // ============================================================================
    
    function log(...args) {
        if (CONFIG.debug) {
            console.log('[Chess Clock Color]', ...args);
        }
    }
    
    function parseTime(timeString) {
        // Parse time strings like "1:23", "0:05", "1:23.4"
        if (!timeString) return 0;
        
        const parts = timeString.split(':');
        if (parts.length === 2) {
            const minutes = parseInt(parts[0]) || 0;
            const seconds = parseFloat(parts[1]) || 0;
            return minutes * 60 + seconds;
        }
        return 0;
    }
    
    function detectGameType(totalSeconds) {
        // Detect game type based on starting time
        if (totalSeconds <= 180) return 'bullet';      // ≤ 3 minutes
        if (totalSeconds <= 600) return 'blitz';       // ≤ 10 minutes
        return 'rapid';                                 // > 10 minutes
    }
    
    function getClockElements() {
        // Chess.com clock structure (validated Jan 2026):
        // - Player clock: .clock-bottom .clock-time-monospace
        // - Opponent clock: .clock-top .clock-time-monospace
        // - Active turn: .clock-player-turn class added to player's clock component
        
        let playerClock = null;
        let opponentClock = null;
        
        // Primary selectors for Chess.com's current structure
        const bottomClock = document.querySelector('.clock-bottom .clock-time-monospace');
        const topClock = document.querySelector('.clock-top .clock-time-monospace');
        
        if (bottomClock && topClock) {
            playerClock = bottomClock;      // Player is always at bottom
            opponentClock = topClock;       // Opponent is always at top
            log('Clocks found:', {
                playerTime: playerClock.textContent,
                opponentTime: opponentClock.textContent
            });
            return { playerClock, opponentClock };
        }
        
        // Fallback: try alternative selectors
        const allTimeElements = document.querySelectorAll('.clock-time-monospace');
        if (allTimeElements.length >= 2) {
            opponentClock = allTimeElements[0];   // First is top (opponent)
            playerClock = allTimeElements[1];     // Second is bottom (player)
            log('Clocks found via fallback');
            return { playerClock, opponentClock };
        }
        
        // Last resort: generic selector
        const genericClocks = document.querySelectorAll('[class*="clock-time"]');
        if (genericClocks.length >= 2) {
            opponentClock = genericClocks[0];
            playerClock = genericClocks[1];
            log('Clocks found via generic selector');
            return { playerClock, opponentClock };
        }
        
        log('No clocks found');
        return { playerClock: null, opponentClock: null };
    }
    
    // ============================================================================
    // ALGORITHM IMPLEMENTATIONS
    // ============================================================================
    
    function calculateWeightedIntensity(playerTime, opponentTime, startingTime) {
        // Factor 1: Absolute time (normalized 0-1, inverted so low time = high value)
        const maxTimeForCalc = 300; // 5 minutes as reference
        const absoluteFactor = 1 - Math.min(playerTime / maxTimeForCalc, 1);
        
        // Factor 2: Percentage of starting time used (0-1)
        const percentageFactor = startingTime > 0 ? 
            1 - (playerTime / startingTime) : 0;
        
        // Factor 3: Relative time disadvantage (0-1)
        const timeDiff = opponentTime - playerTime;
        const relativeFactor = timeDiff > 0 ? 
            Math.min(timeDiff / 60, 1) : 0; // Max out at 60s difference
        
        // Weighted combination
        const intensity = (
            CONFIG.weights.absolute * absoluteFactor +
            CONFIG.weights.percentage * percentageFactor +
            CONFIG.weights.relative * relativeFactor
        );
        
        log('Weighted:', { absoluteFactor, percentageFactor, relativeFactor, intensity });
        return Math.max(0, Math.min(1, intensity));
    }
    
    function calculateExponentialIntensity(playerTime, opponentTime, startingTime) {
        // First calculate a base pressure score using similar factors
        const absoluteFactor = 1 - Math.min(playerTime / 300, 1);
        const percentageFactor = startingTime > 0 ? 
            1 - (playerTime / startingTime) : 0;
        const timeDiff = opponentTime - playerTime;
        const relativeFactor = timeDiff > 0 ? Math.min(timeDiff / 60, 1) : 0;
        
        const pressureScore = (absoluteFactor + percentageFactor + relativeFactor) / 3;
        
        // Apply exponential curve
        const intensity = 1 - Math.exp(-CONFIG.exponentialSteepness * pressureScore * 5);
        
        log('Exponential:', { pressureScore, intensity });
        return Math.max(0, Math.min(1, intensity));
    }
    
    function calculateZoneIntensity(playerTime, opponentTime, startingTime) {
        let baseIntensity = 0;
        
        if (playerTime > CONFIG.zones.safe) {
            baseIntensity = 0;
        } else if (playerTime > CONFIG.zones.caution) {
            // Safe to Caution: 0-0.25
            const range = CONFIG.zones.safe - CONFIG.zones.caution;
            const progress = (CONFIG.zones.safe - playerTime) / range;
            baseIntensity = progress * 0.25;
        } else if (playerTime > CONFIG.zones.warning) {
            // Caution to Warning: 0.25-0.5
            const range = CONFIG.zones.caution - CONFIG.zones.warning;
            const progress = (CONFIG.zones.caution - playerTime) / range;
            baseIntensity = 0.25 + progress * 0.25;
        } else if (playerTime > CONFIG.zones.critical) {
            // Warning to Critical: 0.5-0.75
            const range = CONFIG.zones.warning - CONFIG.zones.critical;
            const progress = (CONFIG.zones.warning - playerTime) / range;
            baseIntensity = 0.5 + progress * 0.25;
        } else {
            // Critical to Emergency: 0.75-1.0
            const progress = Math.min(CONFIG.zones.critical / Math.max(playerTime, 1), 2);
            baseIntensity = 0.75 + Math.min(progress * 0.125, 0.25);
        }
        
        // Modify based on opponent time advantage
        const timeDiff = opponentTime - playerTime;
        if (timeDiff > 30) {
            baseIntensity = Math.min(baseIntensity * 1.3, 1);
        }
        
        log('Zones:', { playerTime, baseIntensity });
        return baseIntensity;
    }
    
    function calculateAdaptiveIntensity(playerTime, opponentTime, startingTime) {
        const timePercentage = startingTime > 0 ? playerTime / startingTime : 0;
        const timeDiff = opponentTime - playerTime;
        const diffPercentage = opponentTime > 0 ? (timeDiff / opponentTime) * 100 : 0;
        
        let intensity = 0;
        
        // Special rule for bullet: < 10s with opponent > 15s = start showing red
        if (gameType === 'bullet' && playerTime < 10 && opponentTime > 10) {
            // Quickly ramp to red (start at 0.75 intensity = red-orange range)
            const timeFactor = 1 - (playerTime / 10); // 0 at 10s, 1 at 0s
            intensity = 0.75 + (timeFactor * 0.25); // Range: 0.75 to 1.0
            log('Bullet special rule triggered:', { playerTime, opponentTime, intensity });
            return Math.max(0, Math.min(1, intensity));
        }
        
        // Rule 1: With more than 10% time remaining, only show if differential > 20%
        if (timePercentage > 0.1) {
            if (diffPercentage > 20) {
                // Show based on how much behind you are
                intensity = Math.min(diffPercentage / 50, 0.4); // Cap at 0.4 in early game
            } else {
                intensity = 0; // No overlay
            }
        }
        // Rule 2: Less than 10% time but more than 75 seconds - show if differential > 20%
        else if (playerTime > 75) {
            if (diffPercentage > 20) {
                intensity = Math.min(diffPercentage / 40, 0.6);
            } else {
                // Even if diff is small, show some indication since time is getting low
                intensity = Math.min((1 - timePercentage) * 0.3, 0.3);
            }
        }
        // Rule 3: Less than 75 seconds - combine total time and differential
        else {
            // Absolute time factor (0-1, where 0s = 1.0)
            const absoluteFactor = 1 - Math.min(playerTime / 75, 1);
            
            // Differential factor (0-1)
            const diffFactor = Math.min(Math.max(timeDiff, 0) / 60, 1);
            
            // Combined: 60% absolute time, 40% differential
            // This ensures we always hit max intensity at time=0
            intensity = (0.6 * absoluteFactor) + (0.4 * diffFactor);
            
            // Ensure we reach full intensity at time = 0
            if (playerTime <= 0.1) {
                intensity = 1.0;
            }
        }
        
        log('Adaptive:', { playerTime, timePercentage, timeDiff, diffPercentage, intensity });
        return Math.max(0, Math.min(1, intensity));
    }
    
    function calculateIntensity(playerTime, opponentTime, startingTime) {
        switch (CONFIG.algorithm) {
            case 'exponential':
                return calculateExponentialIntensity(playerTime, opponentTime, startingTime);
            case 'zones':
                return calculateZoneIntensity(playerTime, opponentTime, startingTime);
            case 'adaptive':
                return calculateAdaptiveIntensity(playerTime, opponentTime, startingTime);
            case 'weighted':
            default:
                return calculateWeightedIntensity(playerTime, opponentTime, startingTime);
        }
    }
    
    // ============================================================================
    // OVERLAY MANAGEMENT
    // ============================================================================
    
    function createOverlay() {
        overlay = document.createElement('div');
        overlay.id = 'chess-clock-overlay';
        overlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background-color: rgba(${CONFIG.overlayColor}, 0);
            pointer-events: none;
            z-index: 9999;
            transition: background-color 0.3s ease;
        `;
        document.body.appendChild(overlay);
        log('Overlay created');
    }
    
    function getColorForIntensity(intensity) {
        // Interpolate between color gradient stops based on intensity
        const { colorGradient } = CONFIG;
        
        if (intensity <= 0.2) {
            // safe to caution (0-0.2)
            return interpolateColor(colorGradient.safe, colorGradient.caution, intensity / 0.2);
        } else if (intensity <= 0.5) {
            // caution to warning (0.2-0.5)
            return interpolateColor(colorGradient.caution, colorGradient.warning, (intensity - 0.2) / 0.3);
        } else if (intensity <= 0.75) {
            // warning to critical (0.5-0.75)
            return interpolateColor(colorGradient.warning, colorGradient.critical, (intensity - 0.5) / 0.25);
        } else {
            // critical to emergency (0.75-1.0)
            return interpolateColor(colorGradient.critical, colorGradient.emergency, (intensity - 0.75) / 0.25);
        }
    }
    
    function interpolateColor(color1, color2, factor) {
        const r = Math.round(color1.r + (color2.r - color1.r) * factor);
        const g = Math.round(color1.g + (color2.g - color1.g) * factor);
        const b = Math.round(color1.b + (color2.b - color1.b) * factor);
        return { r, g, b };
    }
    
    function updateOverlay(intensity) {
        if (!overlay) {
            createOverlay();
        }
        
        if (intensity < 0.01) {
            overlay.style.display = 'none';
            return;
        }
        
        overlay.style.display = 'block';
        
        // Get color based on intensity
        const color = getColorForIntensity(intensity);
        
        // Use constant opacity, color changes
        overlay.style.backgroundColor = `rgba(${color.r}, ${color.g}, ${color.b}, ${CONFIG.constantOpacity})`;
        
        log('Overlay updated:', { intensity, color, opacity: CONFIG.constantOpacity });
    }
    
    function shouldPulse(playerTime) {
        if (!CONFIG.pulse.enabled) return false;
        
        const threshold = gameType === 'bullet' ? 
            CONFIG.pulse.bulletThreshold : 
            CONFIG.pulse.blitzThreshold;
        
        return playerTime <= threshold && playerTime > 0;
    }
    
    function applyPulseEffect(intensity) {
        if (!overlay) return;
        
        // Get base color and pulsed color
        const baseColor = getColorForIntensity(intensity);
        const pulseColor = getColorForIntensity(Math.min(intensity * 1.2, 1.0)); // Slightly more intense
        
        // Create pulsing effect using CSS animation
        const pulseKeyframes = `
            @keyframes chessPulse {
                0%, 100% { 
                    background-color: rgba(${baseColor.r}, ${baseColor.g}, ${baseColor.b}, ${CONFIG.constantOpacity}); 
                }
                50% { 
                    background-color: rgba(${pulseColor.r}, ${pulseColor.g}, ${pulseColor.b}, ${CONFIG.constantOpacity * CONFIG.pulse.intensityMultiplier}); 
                }
            }
        `;
        
        // Update or add keyframes
        let style = document.getElementById('chess-pulse-style');
        if (!style) {
            style = document.createElement('style');
            style.id = 'chess-pulse-style';
            document.head.appendChild(style);
        }
        style.textContent = pulseKeyframes;
        
        overlay.style.animation = `chessPulse ${CONFIG.pulse.speed}s ease-in-out infinite`;
    }
    
    function removePulseEffect() {
        if (!overlay) return;
        overlay.style.animation = 'none';
    }
    
    // ============================================================================
    // MAIN GAME MONITORING
    // ============================================================================
    
    let initialTimeDetected = false;
    let startingTime = 180; // Default 3 minutes
    
    function updateTimePressure() {
        const { playerClock, opponentClock } = getClockElements();
        
        if (!playerClock || !opponentClock) {
            log('Clock elements not found');
            return;
        }
        
        const playerTimeStr = playerClock.textContent.trim();
        const opponentTimeStr = opponentClock.textContent.trim();
        
        const playerTime = parseTime(playerTimeStr);
        const opponentTime = parseTime(opponentTimeStr);
        
        log('Times:', { playerTime, opponentTime });
        
        // Detect starting time on first read
        if (!initialTimeDetected && playerTime > 0) {
            startingTime = Math.max(playerTime, opponentTime);
            gameType = detectGameType(startingTime);
            initialTimeDetected = true;
            log('Game detected:', { gameType, startingTime });
        }
        
        // Calculate intensity
        const intensity = calculateIntensity(playerTime, opponentTime, startingTime);
        
        // Update overlay
        updateOverlay(intensity);
        
        // Apply or remove pulse effect
        if (shouldPulse(playerTime)) {
            applyPulseEffect(intensity);
        } else {
            removePulseEffect();
        }
    }
    
    function startMonitoring() {
        if (updateTimer) return;
        
        log('Starting monitoring');
        updateTimer = setInterval(updateTimePressure, CONFIG.updateInterval);
    }
    
    function stopMonitoring() {
        if (updateTimer) {
            clearInterval(updateTimer);
            updateTimer = null;
            log('Stopped monitoring');
        }
        
        // Hide overlay when game ends
        if (overlay) {
            overlay.style.display = 'none';
            removePulseEffect();
        }
        
        // Reset state
        initialTimeDetected = false;
    }
    
    // ============================================================================
    // INITIALIZATION
    // ============================================================================
    
    function detectGameState() {
        // Check if game is active by looking for clock elements
        const { playerClock, opponentClock } = getClockElements();
        
        if (playerClock && opponentClock) {
            startMonitoring();
        } else {
            stopMonitoring();
        }
    }
    
    function init() {
        log('Initializing Chess Clock Color overlay');
        
        createOverlay();
        
        // Start monitoring
        detectGameState();
        
        // Watch for game state changes
        const observer = new MutationObserver(() => {
            detectGameState();
        });
        
        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
        
        log('Initialization complete');
    }
    
    // Wait for page to be fully loaded
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
    
})();
