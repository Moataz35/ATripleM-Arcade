(function () {
    "use strict";

    // Natural dimensions of app/bg5.jpeg
    const IMG_W = 2688;
    const IMG_H = 1512;

    // Exact bulb centers (% of image) & colors detected from app/bg5.jpeg
    // type: 'y' = warm gold, 'r' = red, 'g' = green
    const BULBS = [
        // Left string (18 bulbs)
        [1.041, 9.640, "y"],
        [3.085, 7.383, "r"],
        [4.792, 10.533, "g"],
        [6.626, 7.563, "y"],
        [8.919, 9.781, "r"],
        [10.323, 6.094, "y"],
        [12.488, 7.669, "g"],
        [13.348, 3.559, "r"],
        [15.688, 4.366, "y"],
        [17.732, 3.519, "g"],
        [20.154, 2.267, "y"],
        [21.594, 6.237, "r"],
        [23.796, 4.136, "g"],
        [26.019, 7.421, "y"],
        [28.434, 4.418, "y"],
        [31.102, 6.474, "r"],
        [32.558, 2.576, "g"],
        [35.095, 3.667, "y"],
        // Right string (18 bulbs)
        [65.785, 3.784, "y"],
        [68.287, 2.620, "g"],
        [69.801, 6.563, "r"],
        [72.456, 4.447, "y"],
        [74.882, 7.446, "y"],
        [77.088, 4.119, "g"],
        [79.278, 6.196, "r"],
        [80.629, 2.253, "y"],
        [82.937, 3.510, "g"],
        [84.466, 4.409, "y"],
        [86.779, 3.568, "r"],
        [87.692, 7.685, "g"],
        [89.834, 6.074, "y"],
        [91.254, 9.843, "r"],
        [93.473, 7.575, "y"],
        [95.322, 10.561, "g"],
        [96.995, 7.410, "r"],
        [99.040, 9.616, "y"]
    ];

    // Staggered phase groups mimic real alternating fairy-light controllers
    const COLOR_ORDER = { y: 0, r: 1, g: 2 };

    function initLights() {
        if (document.querySelector(".bg-lights")) {
            return;
        }

        const layer = document.createElement("div");
        layer.className = "bg-lights";
        layer.setAttribute("aria-hidden", "true");

        const nodes = BULBS.map(([xp, yp, color], idx) => {
            const el = document.createElement("span");
            el.className = `fairy-bulb bulb-${color}`;

            // Alternating twinkle delay by color + subtle wave offset along the string
            const colorPhase = COLOR_ORDER[color] * 0.9;
            const wavePhase = (idx % 18) * 0.09;
            const duration = 2.6 + (idx % 3) * 0.35;

            el.style.animationDuration = `${duration.toFixed(2)}s`;
            el.style.animationDelay = `-${(colorPhase + wavePhase).toFixed(2)}s`;

            layer.appendChild(el);
            return { el, xp, yp };
        });

        document.body.prepend(layer);

        function positionBulbs() {
            const vw = window.innerWidth;
            const vh = window.innerHeight;
            const scale = Math.max(vw / IMG_W, vh / IMG_H);
            const rw = IMG_W * scale;
            const rh = IMG_H * scale;
            const offsetX = (vw - rw) / 2;
            const offsetY = (vh - rh) / 2;
            const bulbSize = Math.max(26, Math.min(76, rw * 0.032));

            nodes.forEach(({ el, xp, yp }) => {
                const x = offsetX + (xp / 100) * rw;
                const y = offsetY + (yp / 100) * rh;
                el.style.left = `${x.toFixed(1)}px`;
                el.style.top = `${y.toFixed(1)}px`;
                el.style.width = `${bulbSize.toFixed(1)}px`;
                el.style.height = `${bulbSize.toFixed(1)}px`;
            });
        }

        let rafId = 0;
        window.addEventListener("resize", () => {
            if (rafId) {
                return;
            }
            rafId = window.requestAnimationFrame(() => {
                rafId = 0;
                positionBulbs();
            });
        });

        positionBulbs();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initLights);
    } else {
        initLights();
    }
})();
