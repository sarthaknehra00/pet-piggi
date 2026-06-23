// --- PIGGI WEBSITE LOGIC & INTERACTIONS ---

document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const snout = document.getElementById('pig-snout-interactive');
    const boopCountEl = document.getElementById('boop-count');
    const speechBubble = document.getElementById('speech-bubble');
    const speechText = document.getElementById('speech-text');
    const particlesContainer = document.getElementById('particles-container');
    const musicToggle = document.getElementById('music-toggle');
    const envelope = document.getElementById('envelope');
    const letterCard = document.getElementById('letter-card');
    const letterBody = document.getElementById('letter-body');
    const closeLetterBtn = document.getElementById('close-letter-btn');
    const pigWrapper = document.getElementById('pig-wrapper');

    // State Variables
    let boopCount = parseInt(localStorage.getItem('piggi_boop_count')) || 0;
    let soundEnabled = true;
    let isTyping = false;
    let typingTimeout = null;

    // Initialize Boop Count display
    boopCountEl.textContent = boopCount;

    // List of cute/teasing speech quotes for Anuradha the Piggi
    const boopPhrases = [
        "Oink! You booped my nose! 🐽",
        "Snort! I'm calling the police! (Just kidding, boop again) 🚓",
        "Oink! That tickles! 😂",
        "Snort! Sarthak loves you the most! 💕",
        "Oink! Feed me chocolates immediately! 🍫",
        "Snort! You are the most beautiful piggi in the world! 🌸",
        "Oink! Stop teasing me, but also boop me more! 🐽",
        "Oink! *angrily wiggles nose* 🦖",
        "Snort! *blushes in baby pink* 😊",
        "Oink! Drama level has increased by 10%! 📈",
        "Oink! My eyes are beautiful? Yes, tell me more! ✨",
        "Snort! Stop scrolling and come cuddle me! 🧸",
        "Oink! Sleepy piggi wants a 12-hour nap... 😴",
        "Snort! You look cute today! *happy oinks* 🐷"
    ];

    // Letter text to type
    const letterText = `Dear Anuradha (my favorite Piggi 🐷),

Even though I tease you all day by calling you a piggi, you know you are the most precious person in my life. 

You have the most beautiful eyes that I can get lost in forever, the cutest nose that begs to be booped, and a heart that makes me feel like the luckiest person alive. 

Thank you for being my constant source of happiness, my favorite drama queen, and my beautiful partner. I love you to the moon and back!

Forever yours,`;

    // --- AUDIO SYNTHESIZER (WEB AUDIO API) ---
    // Generates a cute synthesized "oink" or game-like sound effect
    function playOinkSound() {
        if (!soundEnabled) return;

        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (!AudioContext) return;
            const ctx = new AudioContext();

            // Create nodes
            const osc = ctx.createOscillator();
            const osc2 = ctx.createOscillator();
            const gainNode = ctx.createGain();
            const filter = ctx.createBiquadFilter();

            // Set up modulation for the "oink/snort" growl
            const mod = ctx.createOscillator();
            const modGain = ctx.createGain();
            
            // Oink growl frequency (around 45Hz)
            mod.frequency.setValueAtTime(45, ctx.currentTime);
            modGain.gain.setValueAtTime(30, ctx.currentTime);
            
            // Connect modulator to oscillator frequency
            mod.connect(modGain);
            modGain.connect(osc.frequency);
            modGain.connect(osc2.frequency);

            // Set up main oscillators
            // Osc 1: Sawtooth for growl/oink body
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(110, ctx.currentTime);
            // Sweep frequency up and down for pitch envelope
            osc.frequency.exponentialRampToValueAtTime(160, ctx.currentTime + 0.08);
            osc.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.2);

            // Osc 2: Triangle for warmth
            osc2.type = 'triangle';
            osc2.frequency.setValueAtTime(115, ctx.currentTime);
            osc2.frequency.exponentialRampToValueAtTime(165, ctx.currentTime + 0.08);
            osc2.frequency.exponentialRampToValueAtTime(105, ctx.currentTime + 0.2);

            // Filter settings (Bandpass to highlight the nasal "snort" frequency)
            filter.type = 'bandpass';
            filter.frequency.setValueAtTime(350, ctx.currentTime);
            filter.frequency.exponentialRampToValueAtTime(500, ctx.currentTime + 0.08);
            filter.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + 0.2);
            filter.Q.setValueAtTime(2.5, ctx.currentTime);

            // Gain/Volume envelope
            gainNode.gain.setValueAtTime(0, ctx.currentTime);
            gainNode.gain.linearRampToValueAtTime(0.3, ctx.currentTime + 0.02);
            gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.22);

            // Connections
            osc.connect(filter);
            osc2.connect(filter);
            filter.connect(gainNode);
            gainNode.connect(ctx.destination);

            // Start & Stop
            mod.start();
            osc.start();
            osc2.start();
            
            mod.stop(ctx.currentTime + 0.25);
            osc.stop(ctx.currentTime + 0.25);
            osc2.stop(ctx.currentTime + 0.25);
        } catch (e) {
            console.error("Audio generation failed:", e);
        }
    }

    // Toggle sound
    musicToggle.addEventListener('click', () => {
        soundEnabled = !soundEnabled;
        if (soundEnabled) {
            musicToggle.querySelector('.btn-icon').textContent = '🔊';
            musicToggle.querySelector('.btn-text').textContent = 'Sound Effects: On';
            playOinkSound(); // Test sound
        } else {
            musicToggle.querySelector('.btn-icon').textContent = '🔇';
            musicToggle.querySelector('.btn-text').textContent = 'Sound Effects: Off';
        }
    });

    // --- FLOATING PARTICLES GENERATOR ---
    function spawnParticle(x = null, y = null, type = null) {
        const particle = document.createElement('div');
        particle.className = 'floating-particle';
        
        // Emojis to float
        const emojis = ['💖', '❤️', '🌸', '🐷', '🐽', '✨', '💕'];
        particle.textContent = type || emojis[Math.floor(Math.random() * emojis.length)];

        // Position
        const left = x !== null ? x : Math.random() * 100; // percent
        const drift = (Math.random() * 200 - 100) + 'px';
        const rotation = (Math.random() * 360 + 90) + 'deg';
        const duration = (Math.random() * 4 + 4) + 's'; // 4s to 8s
        const fontSize = (Math.random() * 12 + 16) + 'px'; // 16px to 28px

        // Apply Styles
        particle.style.fontSize = fontSize;
        particle.style.animationDuration = duration;
        particle.style.setProperty('--drift', drift);
        particle.style.setProperty('--rotation', rotation);

        if (x !== null && y !== null) {
            // Absolute positioning from click coordinates
            particle.style.position = 'fixed';
            particle.style.left = x + 'px';
            particle.style.top = y + 'px';
            particle.style.bottom = 'auto';
            // Custom vertical animation
            particle.style.animationName = 'floatUpFromPoint';
            
            // Add custom animation for clicking source
            const styleId = 'temp-click-anim-style';
            let styleEl = document.getElementById(styleId);
            if (!styleEl) {
                styleEl = document.createElement('style');
                styleEl.id = styleId;
                styleEl.innerHTML = `
                    @keyframes floatUpFromPoint {
                        0% { transform: translateY(0) scale(0.6); opacity: 1; }
                        100% { transform: translateY(-300px) translateX(var(--drift)) rotate(var(--rotation)) scale(1.2); opacity: 0; }
                    }
                `;
                document.head.appendChild(styleEl);
            }
            particle.style.animationName = 'floatUpFromPoint';
            particle.style.animationDuration = '1.5s';
        } else {
            particle.style.left = left + '%';
        }

        particlesContainer.appendChild(particle);

        // Remove element after animation finishes
        particle.addEventListener('animationend', () => {
            particle.remove();
        });
    }

    // Auto spawn background particles every 2 seconds
    setInterval(() => {
        // Only spawn if tab is active to save resources
        if (!document.hidden && particlesContainer.childElementCount < 20) {
            spawnParticle();
        }
    }, 2000);

    // Spawn initial particles
    for (let i = 0; i < 8; i++) {
        setTimeout(() => spawnParticle(), i * 300);
    }

    // --- BOOP FUNCTIONALITY ---
    function boopPig(e) {
        // Prevent default double-tap zoom
        if (e) e.preventDefault();

        // Increment count
        boopCount++;
        localStorage.setItem('piggi_boop_count', boopCount);
        
        // Animate counter value
        boopCountEl.textContent = boopCount;
        boopCountEl.classList.add('pulse');
        setTimeout(() => boopCountEl.classList.remove('pulse'), 150);

        // Animate snout wiggle
        snout.classList.remove('booped');
        void snout.offsetWidth; // Trigger reflow to restart animation
        snout.classList.add('booped');

        // Play cute oink sound
        playOinkSound();

        // Change speech text
        const randomPhrase = boopPhrases[Math.floor(Math.random() * boopPhrases.length)];
        speechText.textContent = randomPhrase;

        // Sparkle/heart burst from snout
        // Find snout center coordinates
        const rect = snout.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        // Spawn a burst of 5 emojis
        const burstEmojis = ['💖', '❤️', '🐽', '✨', '🌸'];
        for (let i = 0; i < 5; i++) {
            setTimeout(() => {
                spawnParticle(
                    centerX + (Math.random() * 20 - 10),
                    centerY + (Math.random() * 20 - 10),
                    burstEmojis[i % burstEmojis.length]
                );
            }, i * 50);
        }
    }

    // Event listeners for booping
    snout.addEventListener('mousedown', boopPig);
    snout.addEventListener('touchstart', boopPig, { passive: false });

    // --- LOVE LETTER TYPEWRITER EFFECT ---
    function typeLetter() {
        isTyping = true;
        letterBody.innerHTML = '';
        letterBody.classList.add('typewriter-cursor');
        
        let index = 0;

        function typeChar() {
            if (index < letterText.length) {
                letterBody.innerHTML += letterText.charAt(index);
                index++;
                
                // Randomize delay slightly to make it look organic (35ms - 55ms)
                const delay = Math.random() * 20 + 35;
                typingTimeout = setTimeout(typeChar, delay);
            } else {
                isTyping = false;
                letterBody.classList.remove('typewriter-cursor');
            }
        }

        typeChar();
    }

    // Open Letter Envelope Interaction
    function openLetter() {
        // Trigger sound
        playOinkSound();

        // Animate envelope fading/collapsing
        envelope.style.transform = 'scale(0.8) translateY(100px)';
        envelope.style.opacity = '0';
        envelope.style.pointerEvents = 'none';

        // Reveal letter card
        setTimeout(() => {
            envelope.classList.add('hidden');
            letterCard.classList.remove('hidden');
            // Trigger reflow
            void letterCard.offsetWidth;
            letterCard.classList.add('active');
            
            // Start typewriter text
            typeLetter();
        }, 300);
    }

    envelope.addEventListener('click', openLetter);

    // Close Letter Interaction
    closeLetterBtn.addEventListener('click', () => {
        // Cancel any active typing timeouts
        if (typingTimeout) clearTimeout(typingTimeout);
        isTyping = false;

        // Animate letter closing
        letterCard.classList.remove('active');
        
        setTimeout(() => {
            letterCard.classList.add('hidden');
            envelope.classList.remove('hidden');
            // Trigger reflow
            void envelope.offsetWidth;
            envelope.style.transform = 'scale(1) translateY(0)';
            envelope.style.opacity = '1';
            envelope.style.pointerEvents = 'auto';
        }, 500);
    });
});
