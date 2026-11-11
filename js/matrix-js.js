(() => {
    const container = document.getElementById('heroCanvasWrap');
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canvas = document.createElement('canvas');
    container.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let nodes = [];
    let streams = [];
    let animFrame = null;
    const mouse = { x: null, y: null, radius: 150 };
    const chars = '01ABCDEF#<>/$%*';

    function setup() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = container.clientWidth || window.innerWidth;
        height = container.clientHeight || window.innerHeight;

        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const nodeCount = Math.min(58, Math.max(24, Math.floor((width * height) / 22000)));
        nodes = Array.from({ length: nodeCount }, () => ({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.45,
            vy: (Math.random() - 0.5) * 0.45,
            r: Math.random() * 1.6 + 1.1,
            hue: Math.random() > 0.35 ? '0, 245, 160' : '0, 184, 255'
        }));

        const colWidth = 34;
        const cols = Math.floor(width / colWidth);
        streams = Array.from({ length: cols }, (_, idx) => ({
            x: idx * colWidth + 10,
            y: Math.random() * height,
            speed: Math.random() * 0.65 + 0.35,
            alpha: Math.random() * 0.12 + 0.04
        }));
    }

    function drawStatic() {
        ctx.clearRect(0, 0, width, height);
        for (let i = 0; i < nodes.length; i++) {
            const a = nodes[i];
            for (let j = i + 1; j < nodes.length; j++) {
                const b = nodes[j];
                const dist = Math.hypot(a.x - b.x, a.y - b.y);
                if (dist < 130) {
                    ctx.strokeStyle = `rgba(0, 245, 160, ${(1 - dist / 130) * 0.16})`;
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.moveTo(a.x, a.y);
                    ctx.lineTo(b.x, b.y);
                    ctx.stroke();
                }
            }
            ctx.fillStyle = `rgba(${a.hue}, 0.55)`;
            ctx.beginPath();
            ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    function tick() {
        ctx.clearRect(0, 0, width, height);

        // Subtle vertical telemetry glyphs
        ctx.font = '12px "JetBrains Mono", monospace';
        for (let i = 0; i < streams.length; i++) {
            const s = streams[i];
            if (i % 2 === 0) {
                const ch = chars.charAt(Math.floor(Math.random() * chars.length));
                ctx.fillStyle = `rgba(0, 245, 160, ${s.alpha})`;
                ctx.fillText(ch, s.x, s.y);
                s.y += s.speed;
                if (s.y > height + 20) {
                    s.y = -10;
                }
            }
        }

        // Neural mesh nodes & connections
        for (let i = 0; i < nodes.length; i++) {
            const a = nodes[i];
            a.x += a.vx;
            a.y += a.vy;

            if (a.x <= 0 || a.x >= width) a.vx *= -1;
            if (a.y <= 0 || a.y >= height) a.vy *= -1;

            if (mouse.x !== null && mouse.y !== null) {
                const mdx = mouse.x - a.x;
                const mdy = mouse.y - a.y;
                const mDist = Math.hypot(mdx, mdy);
                if (mDist < mouse.radius && mDist > 0) {
                    ctx.strokeStyle = `rgba(0, 184, 255, ${(1 - mDist / mouse.radius) * 0.32})`;
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.moveTo(a.x, a.y);
                    ctx.lineTo(mouse.x, mouse.y);
                    ctx.stroke();
                }
            }

            for (let j = i + 1; j < nodes.length; j++) {
                const b = nodes[j];
                const dist = Math.hypot(a.x - b.x, a.y - b.y);
                if (dist < 135) {
                    ctx.strokeStyle = `rgba(0, 245, 160, ${(1 - dist / 135) * 0.2})`;
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.moveTo(a.x, a.y);
                    ctx.lineTo(b.x, b.y);
                    ctx.stroke();
                }
            }

            ctx.fillStyle = `rgba(${a.hue}, 0.72)`;
            ctx.beginPath();
            ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
            ctx.fill();
        }

        animFrame = window.requestAnimationFrame(tick);
    }

    setup();

    if (prefersReducedMotion) {
        drawStatic();
        return;
    }

    window.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        if (e.clientY >= rect.top && e.clientY <= rect.bottom) {
            mouse.x = e.clientX - rect.left;
            mouse.y = e.clientY - rect.top;
        } else {
            mouse.x = null;
            mouse.y = null;
        }
    }, { passive: true });

    window.addEventListener('mouseleave', () => {
        mouse.x = null;
        mouse.y = null;
    });

    let resizeTimer = null;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(setup, 150);
    });

    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            if (animFrame) cancelAnimationFrame(animFrame);
            animFrame = null;
        } else if (!animFrame) {
            animFrame = window.requestAnimationFrame(tick);
        }
    });

    animFrame = window.requestAnimationFrame(tick);
})();
