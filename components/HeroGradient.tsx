"use client";

import { useEffect, useRef } from "react";

/*
  The moving colour behind the hero: every colour flowing across the whole
  header, like a gradient video, drawn live so there is no video file to
  download and no loop point to notice.

  It is a small WebGL shader. Underneath it, .hero-sky in globals.css still
  paints the CSS version, which is what shows without WebGL or JavaScript.

  Kept cheap on purpose: the canvas is drawn at half size (gradients have no
  detail to lose), at 30 frames a second, and not at all while the hero is
  scrolled out of view. Visitors who ask for reduced motion, on their device
  or in the site's own accessibility menu, get a single still frame.
*/

const VERTEX = `
attribute vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }
`;

const FRAGMENT = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 size;
uniform float time;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}

void main() {
  vec2 uv = gl_FragCoord.xy / size;
  // Same size of colour cloud on a wide screen and a tall phone.
  vec2 p = uv * vec2(size.x / size.y, 1.0);
  p *= 1.7 / max(1.0, sqrt(size.x / size.y));
  float t = time * 0.16;

  // Bending the coordinates with more noise is what makes it flow like
  // liquid rather than slide like a picture.
  vec2 warp = vec2(noise(p + vec2(t, -t * 0.7)),
                   noise(p + vec2(5.2 - t * 0.8, 1.3 + t)));
  vec2 q = p + 1.6 * warp;

  vec3 col = vec3(0.024, 0.039, 0.082);                        // night
  col = mix(col, vec3(0.118, 0.235, 0.627),                    // deep blue
            smoothstep(0.25, 0.75, noise(q + vec2(t * 1.3, 0.0))));
  col = mix(col, vec3(0.360, 0.270, 0.720),                    // violet
            smoothstep(0.42, 0.82, noise(q * 1.1 + vec2(3.1, -t * 1.5))));
  col = mix(col, vec3(0.660, 0.118, 0.408),                    // magenta
            smoothstep(0.45, 0.85, noise(q * 0.9 + vec2(-t * 1.2, 7.4 + t))));
  col = mix(col, vec3(0.420, 0.565, 0.973),                    // bright blue
            smoothstep(0.55, 0.92, noise(q * 1.2 + vec2(9.7 + t, t * 0.9))));
  col = mix(col, vec3(0.827, 0.522, 0.647),                    // lilac pink
            smoothstep(0.60, 0.95, noise(q * 1.3 + vec2(t * 0.6, 12.8 - t * 1.4))));

  // Dimmer behind the lockup and buttons, so white text stays readable
  // whatever colour is passing.
  vec2 c = (uv - 0.5) * vec2(1.25, 1.7);
  col *= mix(0.5, 0.95, smoothstep(0.15, 0.85, length(c)));

  // A grain of noise hides the banding dark gradients otherwise show.
  col += (hash(gl_FragCoord.xy) - 0.5) / 255.0;
  gl_FragColor = vec4(col, 1.0);
}
`;

const FRAME_MS = 1000 / 30;

export function HeroGradient() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const hero = canvas?.parentElement;
    if (!canvas || !hero) return;
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false });
    if (!gl) return;

    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      return shader;
    };
    const program = gl.createProgram()!;
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAGMENT));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    // One triangle big enough to cover the canvas.
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );
    const position = gl.getAttribLocation(program, "p");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    const size = gl.getUniformLocation(program, "size");
    const time = gl.getUniformLocation(program, "time");

    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const still = () =>
      media.matches ||
      document.documentElement.dataset.a11yMotion === "reduced";

    let frame = 0;
    let visible = true;
    let elapsed = 20; // Starts part-way in, where the colours are well spread.
    let last = 0;

    const draw = () => {
      gl.uniform1f(time, elapsed);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const resize = () => {
      canvas.width = Math.max(1, Math.round(hero.clientWidth / 2));
      canvas.height = Math.max(1, Math.round(hero.clientHeight / 2));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(size, canvas.width, canvas.height);
      draw();
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      if (now - last < FRAME_MS - 1) return;
      // Capped, so returning to the tab does not jump the colours.
      elapsed += last ? Math.min(now - last, 100) / 1000 : 0;
      last = now;
      draw();
    };

    const sync = () => {
      cancelAnimationFrame(frame);
      last = 0;
      if (visible && !still()) frame = requestAnimationFrame(tick);
    };

    const sizes = new ResizeObserver(resize);
    sizes.observe(hero);
    const onScreen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    onScreen.observe(hero);
    const prefs = new MutationObserver(sync);
    prefs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-a11y-motion"],
    });
    media.addEventListener("change", sync);

    // If the browser reclaims the graphics context, fall back to the CSS.
    const lost = () => {
      cancelAnimationFrame(frame);
      canvas.style.display = "none";
      delete hero.dataset.live;
    };
    canvas.addEventListener("webglcontextlost", lost);

    resize();
    hero.dataset.live = "true";
    canvas.style.opacity = "1";
    sync();

    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      onScreen.disconnect();
      prefs.disconnect();
      media.removeEventListener("change", sync);
      canvas.removeEventListener("webglcontextlost", lost);
      delete hero.dataset.live;
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 size-full opacity-0 transition-opacity duration-700"
    />
  );
}
