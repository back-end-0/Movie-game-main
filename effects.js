// ===== Sound Effects System (Web Audio API - no files needed) =====
const SFX = {
    ctx: null,

    init() {
        if (this.ctx) return;
        try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch(e) {}
    },

    // Unlock audio on first user interaction
    unlock() {
        this.init();
        if (this.ctx && this.ctx.state === "suspended") this.ctx.resume();
    },

    tone(freq, duration, type = "sine", vol = 0.3) {
        if (!this.ctx) this.init();
        if (!this.ctx) return;
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = type;
        o.frequency.value = freq;
        g.gain.setValueAtTime(vol, this.ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
        o.connect(g);
        g.connect(this.ctx.destination);
        o.start();
        o.stop(this.ctx.currentTime + duration);
    },

    // --- Sound Effects ---
    click() {
        this.tone(800, 0.08, "sine", 0.15);
    },

    pop() {
        this.tone(600, 0.06, "sine", 0.2);
        setTimeout(() => this.tone(900, 0.05, "sine", 0.1), 30);
    },

    hit() {
        this.tone(300, 0.1, "square", 0.15);
    },

    swoosh() {
        if (!this.ctx) this.init();
        if (!this.ctx) return;
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = "sine";
        o.frequency.setValueAtTime(400, this.ctx.currentTime);
        o.frequency.exponentialRampToValueAtTime(1200, this.ctx.currentTime + 0.1);
        g.gain.setValueAtTime(0.1, this.ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.15);
        o.connect(g); g.connect(this.ctx.destination);
        o.start(); o.stop(this.ctx.currentTime + 0.15);
    },

    coin() {
        this.tone(988, 0.08, "sine", 0.2);
        setTimeout(() => this.tone(1319, 0.12, "sine", 0.15), 80);
    },

    combo(level) {
        const base = 523 + level * 80;
        this.tone(base, 0.07, "sine", 0.15);
        setTimeout(() => this.tone(base * 1.25, 0.07, "sine", 0.12), 60);
        setTimeout(() => this.tone(base * 1.5, 0.1, "sine", 0.1), 120);
    },

    powerup() {
        [523, 659, 784, 1047].forEach((f, i) => {
            setTimeout(() => this.tone(f, 0.12, "sine", 0.15), i * 60);
        });
    },

    countdown(n) {
        this.tone(n <= 1 ? 880 : 440, 0.15, "square", 0.12);
    },

    levelUp() {
        [523, 659, 784, 1047, 1319].forEach((f, i) => {
            setTimeout(() => this.tone(f, 0.15, "sine", 0.2 - i * 0.03), i * 80);
        });
    },

    explosion() {
        if (!this.ctx) this.init();
        if (!this.ctx) return;
        const bufferSize = this.ctx.sampleRate * 0.3;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 2);
        }
        const source = this.ctx.createBufferSource();
        const g = this.ctx.createGain();
        source.buffer = buffer;
        g.gain.setValueAtTime(0.2, this.ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.3);
        source.connect(g); g.connect(this.ctx.destination);
        source.start();
    },

    bounce() {
        this.tone(220, 0.06, "triangle", 0.15);
        setTimeout(() => this.tone(330, 0.04, "triangle", 0.1), 40);
    },

    drop() {
        if (!this.ctx) this.init();
        if (!this.ctx) return;
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = "sine";
        o.frequency.setValueAtTime(800, this.ctx.currentTime);
        o.frequency.exponentialRampToValueAtTime(100, this.ctx.currentTime + 0.2);
        g.gain.setValueAtTime(0.15, this.ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.25);
        o.connect(g); g.connect(this.ctx.destination);
        o.start(); o.stop(this.ctx.currentTime + 0.25);
    },

    tick() {
        this.tone(1000, 0.03, "sine", 0.08);
    },
};

// ===== Vibration Helper =====
function vibrate(pattern) {
    if (navigator.vibrate) {
        navigator.vibrate(pattern);
    }
}

// ===== Score Popup System =====
function showScorePopup(text, x, y, color = "#fbbf24") {
    const popup = document.createElement("div");
    popup.className = "score-popup";
    popup.textContent = text;
    popup.style.cssText = `left:${x}px;top:${y}px;color:${color};`;
    document.body.appendChild(popup);
    setTimeout(() => popup.remove(), 800);
}

// ===== Confetti System =====
const Confetti = {
    canvas: null, ctx: null, particles: [], animId: null,

    burst(x, y, count = 40) {
        if (!this.canvas) {
            this.canvas = document.createElement("canvas");
            this.canvas.className = "confetti-canvas";
            this.canvas.width = window.innerWidth;
            this.canvas.height = window.innerHeight;
            document.body.appendChild(this.canvas);
            this.ctx = this.canvas.getContext("2d");
            window.addEventListener("resize", () => {
                if (this.canvas) {
                    this.canvas.width = window.innerWidth;
                    this.canvas.height = window.innerHeight;
                }
            });
        }

        const colors = ["#ef4444","#f59e0b","#10b981","#6366f1","#ec4899","#8b5cf6","#fbbf24","#14b8a6"];
        for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
            const speed = 4 + Math.random() * 8;
            this.particles.push({
                x: x || window.innerWidth / 2,
                y: y || window.innerHeight / 3,
                dx: Math.cos(angle) * speed,
                dy: Math.sin(angle) * speed - 3,
                w: 6 + Math.random() * 6,
                h: 4 + Math.random() * 4,
                color: colors[Math.floor(Math.random() * colors.length)],
                rotation: Math.random() * 360,
                rotSpeed: (Math.random() - 0.5) * 12,
                life: 80 + Math.random() * 40,
                gravity: 0.12,
            });
        }

        if (!this.animId) this.loop();
    },

    loop() {
        if (this.particles.length === 0) {
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
            this.animId = null;
            return;
        }

        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        this.particles = this.particles.filter(p => {
            p.x += p.dx;
            p.y += p.dy;
            p.dy += p.gravity;
            p.dx *= 0.99;
            p.rotation += p.rotSpeed;
            p.life--;

            this.ctx.save();
            this.ctx.translate(p.x, p.y);
            this.ctx.rotate((p.rotation * Math.PI) / 180);
            this.ctx.globalAlpha = Math.min(1, p.life / 30);
            this.ctx.fillStyle = p.color;
            this.ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
            this.ctx.restore();

            return p.life > 0;
        });

        this.ctx.globalAlpha = 1;
        this.animId = requestAnimationFrame(() => this.loop());
    },
};

// ===== Enhanced Modal with confetti and sounds =====
if (typeof showModal === "function") {
    const _originalShowModal = showModal;
    showModal = function(config) {
        SFX.unlock();
        if (config.type === "win") {
            setTimeout(() => Confetti.burst(), 200);
            setTimeout(() => SFX.levelUp(), 100);
            vibrate([50, 30, 50, 30, 100]);
        } else if (config.type === "lose") {
            SFX.drop();
            vibrate([200]);
        }
        _originalShowModal(config);
    };
}

// ===== Enhanced playSound with SFX fallback =====
if (typeof playSound === "function") {
    const _originalPlaySound = playSound;
    playSound = function(audioId, rate = 1) {
        SFX.unlock();
        switch(audioId) {
            case "audioCorrect": SFX.pop(); vibrate(30); break;
            case "audioWrong": SFX.hit(); vibrate([50, 20, 50]); break;
            case "audioWin": vibrate([50, 30, 50, 30, 100]); break;
            case "audioLose": SFX.explosion(); vibrate([200]); break;
        }
        _originalPlaySound(audioId, rate);
    };
}

// ===== Interactive Background + Mouse Trail =====
const MouseTrail = {
    canvas: null, ctx: null, active: false,
    trail: [],
    maxTrail: 30,
    dots: [],
    numDots: 65,
    mouse: { x: -999, y: -999 },
    animId: null,
    attractRadius: 200,
    pushRadius: 50,
    connectDist: 140,
    time: 0,

    init() {
        try {
            this.canvas = document.createElement("canvas");
            this.canvas.id = "mouseTrailCanvas";
            this.canvas.style.position = "fixed";
            this.canvas.style.top = "0";
            this.canvas.style.left = "0";
            this.canvas.style.width = "100%";
            this.canvas.style.height = "100%";
            this.canvas.style.pointerEvents = "none";
            this.canvas.style.zIndex = "9990";
            document.body.appendChild(this.canvas);
            this.ctx = this.canvas.getContext("2d");
            this.resize();
            this.createDots();
            window.addEventListener("resize", () => { this.resize(); this.createDots(); });

            var self = this;
            document.addEventListener("mousemove", function(e) {
                self.mouse.x = e.clientX;
                self.mouse.y = e.clientY;
                self.trail.push({ x: e.clientX, y: e.clientY });
                if (self.trail.length > self.maxTrail) self.trail.shift();
            });

            document.addEventListener("touchmove", function(e) {
                var t = e.touches[0];
                self.mouse.x = t.clientX;
                self.mouse.y = t.clientY;
                self.trail.push({ x: t.clientX, y: t.clientY });
                if (self.trail.length > self.maxTrail) self.trail.shift();
            }, { passive: true });

            this.active = true;
            this.loop();
        } catch(err) {
            console.error("MouseTrail init error:", err);
        }
    },

    resize() {
        if (!this.canvas) return;
        this.canvas.width = window.innerWidth || 800;
        this.canvas.height = window.innerHeight || 600;
    },

    createDots() {
        var W = this.canvas.width;
        var H = this.canvas.height;
        this.dots = [];
        var colors = [
            [99,102,241],  // indigo
            [139,92,246],  // purple
            [16,185,129],  // emerald
            [245,158,11],  // amber
            [236,72,153],  // pink
            [56,189,248],  // sky blue
        ];
        for (var i = 0; i < this.numDots; i++) {
            var c = colors[i % colors.length];
            this.dots.push({
                x: Math.random() * W,
                y: Math.random() * H,
                vx: (Math.random() - 0.5) * 0.3,
                vy: (Math.random() - 0.5) * 0.3,
                r: 1 + Math.random() * 2,
                color: c,
                alpha: 0.12 + Math.random() * 0.2,
                baseAlpha: 0.12 + Math.random() * 0.2,
                pulseOffset: Math.random() * Math.PI * 2,
                pulseSpeed: 0.01 + Math.random() * 0.02
            });
        }
    },

    loop() {
        if (!this.active) return;
        this.time++;
        var ctx = this.ctx;
        if (!ctx) return;
        var W = this.canvas.width;
        var H = this.canvas.height;
        ctx.clearRect(0, 0, W, H);

        var mx = this.mouse.x;
        var my = this.mouse.y;
        var hasM = mx > 0 && my > 0;

        // === 1. Update & draw floating dots ===
        for (var i = 0; i < this.dots.length; i++) {
            var d = this.dots[i];

            // Gentle pulse
            var pulse = Math.sin(this.time * d.pulseSpeed + d.pulseOffset);
            d.alpha = d.baseAlpha + pulse * 0.06;
            var drawR = d.r + pulse * 0.3;

            d.x += d.vx;
            d.y += d.vy;

            // Wrap
            if (d.x < -20) d.x = W + 20;
            if (d.x > W + 20) d.x = -20;
            if (d.y < -20) d.y = H + 20;
            if (d.y > H + 20) d.y = -20;

            if (hasM) {
                var ddx = mx - d.x;
                var ddy = my - d.y;
                var dist = Math.sqrt(ddx * ddx + ddy * ddy);

                // Push away if too close
                if (dist < this.pushRadius && dist > 1) {
                    var push = (1 - dist / this.pushRadius) * 0.08;
                    d.vx -= (ddx / dist) * push;
                    d.vy -= (ddy / dist) * push;
                }
                // Attract gently from mid range
                else if (dist < this.attractRadius && dist > 1) {
                    var force = (1 - dist / this.attractRadius) * 0.012;
                    d.vx += (ddx / dist) * force;
                    d.vy += (ddy / dist) * force;
                }

                // Glow brighter near mouse
                if (dist < this.attractRadius) {
                    var boost = (1 - dist / this.attractRadius);
                    d.alpha = Math.min(0.7, d.alpha + boost * 0.3);
                    drawR = d.r + boost * 1.5;
                }
            }

            d.vx *= 0.985;
            d.vy *= 0.985;

            // Main dot
            ctx.beginPath();
            ctx.arc(d.x, d.y, drawR, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(" + d.color[0] + "," + d.color[1] + "," + d.color[2] + "," + d.alpha + ")";
            ctx.fill();

            // Soft glow halo
            ctx.beginPath();
            ctx.arc(d.x, d.y, drawR * 3.5, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(" + d.color[0] + "," + d.color[1] + "," + d.color[2] + "," + (d.alpha * 0.06) + ")";
            ctx.fill();
        }

        // === 2. Connection lines between nearby dots ===
        ctx.lineWidth = 0.6;
        for (var i = 0; i < this.dots.length; i++) {
            for (var j = i + 1; j < this.dots.length; j++) {
                var a = this.dots[i];
                var b = this.dots[j];
                var ddx = a.x - b.x;
                var ddy = a.y - b.y;
                var distSq = ddx * ddx + ddy * ddy;
                if (distSq < this.connectDist * this.connectDist) {
                    var dist = Math.sqrt(distSq);
                    var lineAlpha = (1 - dist / this.connectDist) * 0.1;
                    // Blend colors of both dots
                    var mr = (a.color[0] + b.color[0]) >> 1;
                    var mg = (a.color[1] + b.color[1]) >> 1;
                    var mb = (a.color[2] + b.color[2]) >> 1;
                    ctx.beginPath();
                    ctx.moveTo(a.x, a.y);
                    ctx.lineTo(b.x, b.y);
                    ctx.strokeStyle = "rgba(" + mr + "," + mg + "," + mb + "," + lineAlpha + ")";
                    ctx.stroke();
                }
            }
        }

        // === 3. Mouse-to-dot connections (brighter, gradient lines) ===
        if (hasM) {
            for (var i = 0; i < this.dots.length; i++) {
                var d = this.dots[i];
                var ddx = mx - d.x;
                var ddy = my - d.y;
                var dist = Math.sqrt(ddx * ddx + ddy * ddy);
                if (dist < this.attractRadius) {
                    var lineAlpha = (1 - dist / this.attractRadius) * 0.18;
                    var grad = ctx.createLinearGradient(d.x, d.y, mx, my);
                    grad.addColorStop(0, "rgba(" + d.color[0] + "," + d.color[1] + "," + d.color[2] + "," + lineAlpha + ")");
                    grad.addColorStop(1, "rgba(139,92,246," + (lineAlpha * 0.5) + ")");
                    ctx.beginPath();
                    ctx.moveTo(d.x, d.y);
                    ctx.lineTo(mx, my);
                    ctx.strokeStyle = grad;
                    ctx.lineWidth = 0.5 + (1 - dist / this.attractRadius) * 0.5;
                    ctx.stroke();
                }
            }
        }

        // === 4. Smooth cursor trail with curve ===
        if (this.trail.length > 3) {
            ctx.lineCap = "round";
            ctx.lineJoin = "round";

            // Draw as smooth quadratic curves
            for (var i = 2; i < this.trail.length; i++) {
                var t = i / this.trail.length;
                var p0 = this.trail[i - 2];
                var p1 = this.trail[i - 1];
                var p2 = this.trail[i];
                // Midpoints for smoothing
                var cpx = (p0.x + p1.x + p2.x) / 3;
                var cpy = (p0.y + p1.y + p2.y) / 3;

                ctx.beginPath();
                ctx.moveTo(p1.x, p1.y);
                ctx.quadraticCurveTo(cpx, cpy, p2.x, p2.y);
                ctx.strokeStyle = "rgba(139,92,246," + (t * 0.25) + ")";
                ctx.lineWidth = t * 2.5;
                ctx.stroke();
            }

            // Cursor ambient glow
            if (hasM) {
                var grd = ctx.createRadialGradient(mx, my, 0, mx, my, 55);
                grd.addColorStop(0, "rgba(99,102,241,0.1)");
                grd.addColorStop(0.4, "rgba(139,92,246,0.04)");
                grd.addColorStop(1, "rgba(99,102,241,0)");
                ctx.fillStyle = grd;
                ctx.beginPath();
                ctx.arc(mx, my, 55, 0, Math.PI * 2);
                ctx.fill();

                // Core dot
                ctx.beginPath();
                ctx.arc(mx, my, 2, 0, Math.PI * 2);
                ctx.fillStyle = "rgba(220,215,255,0.45)";
                ctx.fill();
            }
        }

        // Decay trail when mouse stops
        if (this.trail.length > 0) {
            var last = this.trail[this.trail.length - 1];
            var ddx = last.x - this.mouse.x;
            var ddy = last.y - this.mouse.y;
            if (ddx * ddx + ddy * ddy < 1) {
                if (this.trail.length > 1) this.trail.shift();
            }
        }

        var self = this;
        this.animId = requestAnimationFrame(function() { self.loop(); });
    },

    destroy() {
        this.active = false;
        if (this.animId) cancelAnimationFrame(this.animId);
        if (this.canvas) this.canvas.remove();
        this.canvas = null;
    }
};

// ===== Init mouse trail immediately or on ready =====
(function() {
    function startMouseTrail() {
        if (!MouseTrail.active) {
            try { MouseTrail.init(); } catch(e) { console.error("MouseTrail:", e); }
        }
    }
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", startMouseTrail);
    } else {
        startMouseTrail();
    }
})();

// ===== Menu card click sound =====
document.addEventListener("DOMContentLoaded", () => {

    // Parallax on hero section orbs
    const hero = document.querySelector(".brand-hero");
    if (hero) {
        document.addEventListener("mousemove", (e) => {
            const x = (e.clientX / window.innerWidth - 0.5) * 20;
            const y = (e.clientY / window.innerHeight - 0.5) * 20;
            hero.style.setProperty("--parallax-x", x + "px");
            hero.style.setProperty("--parallax-y", y + "px");
        });
    }
    // Unlock audio on first touch/click
    const unlockHandler = () => { SFX.unlock(); document.removeEventListener("click", unlockHandler); document.removeEventListener("touchstart", unlockHandler); };
    document.addEventListener("click", unlockHandler);
    document.addEventListener("touchstart", unlockHandler);

    // Menu card sounds + 3D tilt effect
    document.querySelectorAll(".menu-card").forEach(card => {
        card.addEventListener("click", () => { SFX.swoosh(); vibrate(20); });

        // 3D tilt on mouse move
        card.addEventListener("mousemove", (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = ((y - centerY) / centerY) * -8;
            const rotateY = ((x - centerX) / centerX) * 8;
            card.style.transform = `perspective(600px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px) scale(1.02)`;
        });

        card.addEventListener("mouseleave", () => {
            card.style.transform = "";
        });
    });

    // Back button sounds
    document.querySelectorAll(".btn-back").forEach(btn => {
        btn.addEventListener("click", () => { SFX.click(); });
    });

    // Lang toggle sound
    document.querySelectorAll(".lang-toggle").forEach(btn => {
        btn.addEventListener("click", () => { SFX.tick(); });
    });

    // Modal button sound
    const modalBtn = document.getElementById("modalBtn");
    if (modalBtn) {
        modalBtn.addEventListener("click", () => { SFX.swoosh(); vibrate(20); });
    }
});
