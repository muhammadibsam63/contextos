"use client";

import * as React from "react";
import * as THREE from "three";

interface UniverseNode {
  id: string;
  label: string;
  kind: string;
  detail: string;
  color: number;
}

const NODES: UniverseNode[] = [
  {
    id: "personal",
    label: "Personal context",
    kind: "PERSONAL",
    detail: "Notes, preferences and history you own and can revoke at any time.",
    color: 0xff5722,
  },
  {
    id: "professional",
    label: "Professional context",
    kind: "PROFESSIONAL",
    detail: "Roles, skills and work history shared only with applications you approve.",
    color: 0xffd166,
  },
  {
    id: "documents",
    label: "Documents",
    kind: "DOCUMENT",
    detail: "Files processed into structured, searchable context records.",
    color: 0xf43f83,
  },
  {
    id: "projects",
    label: "Projects",
    kind: "PROJECT",
    detail: "Grouped context with relationships, versions and shared access.",
    color: 0xff7939,
  },
  {
    id: "ai",
    label: "AI applications",
    kind: "APPLICATION",
    detail: "Assistants that must cite the exact records they were allowed to read.",
    color: 0xffd166,
  },
  {
    id: "dev",
    label: "Developer apps",
    kind: "APPLICATION",
    detail: "Scoped API keys and OAuth tokens with expiry and revocation.",
    color: 0xf43f83,
  },
  {
    id: "business",
    label: "Business systems",
    kind: "ORGANIZATION",
    detail: "Organization-scoped context with tenant isolation enforced server-side.",
    color: 0xff5722,
  },
  {
    id: "research",
    label: "Research",
    kind: "KNOWLEDGE",
    detail: "Sources and findings linked through the context graph.",
    color: 0xf5d6a4,
  },
];

const FALLBACK_POSITIONS = NODES.map((_, i) => {
  const angle = (i / NODES.length) * Math.PI * 2 - Math.PI / 2;
  return { x: 50 + Math.cos(angle) * 36, y: 50 + Math.sin(angle) * 34 };
});

function radialTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.18, "rgba(255,214,160,0.55)");
    g.addColorStop(0.48, "rgba(255,121,57,0.16)");
    g.addColorStop(1, "rgba(255,87,34,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  return new THREE.CanvasTexture(canvas);
}

/**
 * The CONTEXTOS planetary system.
 *
 * A dark metallic core wrapped in layered orbital rings, energy satellites,
 * geometric shards and a warm particle field. Everything is lit in the brand
 * palette (ember / champagne / magenta) and rendered on demand: paused when
 * offscreen, a single frame under reduced motion, and a static SVG fallback if
 * WebGL is unavailable.
 */
export default function ContextUniverse() {
  const mountRef = React.useRef<HTMLDivElement>(null);
  const [selected, setSelected] = React.useState<UniverseNode | null>(null);
  const [failed, setFailed] = React.useState(false);
  const [ready, setReady] = React.useState(false);

  React.useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    let disposed = false;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      setFailed(true);
      return;
    }

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const width = Math.max(1, mount.clientWidth);
    const height = Math.max(1, mount.clientHeight);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, coarse ? 1.5 : 1.9));
    renderer.setSize(width, height, false);
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    mount.appendChild(renderer.domElement);
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.cursor = "grab";
    renderer.domElement.style.touchAction = "pan-y";

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.55, 9.6);
    camera.lookAt(0, 0, 0);

    const root = new THREE.Group();
    root.rotation.z = -0.14;
    scene.add(root);

    const disposables: { dispose: () => void }[] = [];

    /* ── lighting ────────────────────────────────────────────── */
    scene.add(new THREE.AmbientLight(0x40312b, 1.6));
    const key = new THREE.DirectionalLight(0xffd166, 2.1);
    key.position.set(4, 5, 6);
    scene.add(key);
    const ember = new THREE.PointLight(0xff5722, 42, 24, 1.8);
    ember.position.set(-3.4, -1.4, 3.4);
    scene.add(ember);
    const magenta = new THREE.PointLight(0xf43f83, 26, 22, 2);
    magenta.position.set(3.8, 2.4, -3.6);
    scene.add(magenta);

    /* ── core planet ─────────────────────────────────────────── */
    const coreGeometry = new THREE.SphereGeometry(1.58, 72, 72);
    const coreMaterial = new THREE.MeshStandardMaterial({
      color: 0x1a1210,
      metalness: 0.94,
      roughness: 0.32,
      emissive: 0x2a0c03,
      emissiveIntensity: 0.75,
    });
    const core = new THREE.Mesh(coreGeometry, coreMaterial);
    root.add(core);
    disposables.push(coreGeometry, coreMaterial);

    const wireGeometry = new THREE.SphereGeometry(1.605, 30, 30);
    const wireMaterial = new THREE.MeshBasicMaterial({
      color: 0xff7939,
      wireframe: true,
      transparent: true,
      opacity: 0.09,
    });
    const wire = new THREE.Mesh(wireGeometry, wireMaterial);
    root.add(wire);
    disposables.push(wireGeometry, wireMaterial);

    const atmosphereGeometry = new THREE.SphereGeometry(1.82, 48, 48);
    const atmosphereMaterial = new THREE.MeshBasicMaterial({
      color: 0xff5722,
      transparent: true,
      opacity: 0.055,
      side: THREE.BackSide,
    });
    root.add(new THREE.Mesh(atmosphereGeometry, atmosphereMaterial));
    disposables.push(atmosphereGeometry, atmosphereMaterial);

    /* warm bloom behind the planet */
    const glowTexture = radialTexture();
    const glowMaterial = new THREE.SpriteMaterial({
      map: glowTexture,
      color: 0xffffff,
      transparent: true,
      opacity: 0.62,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const glow = new THREE.Sprite(glowMaterial);
    glow.scale.set(7.6, 7.6, 1);
    glow.position.set(0, 0, -1.4);
    root.add(glow);
    disposables.push(glowTexture, glowMaterial);

    /* inner energy heart */
    const heartGeometry = new THREE.IcosahedronGeometry(0.34, 1);
    const heartMaterial = new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.9 });
    const heart = new THREE.Mesh(heartGeometry, heartMaterial);
    root.add(heart);
    disposables.push(heartGeometry, heartMaterial);

    /* ── orbital rings ───────────────────────────────────────── */
    const ringSpecs = [
      { radius: 2.32, tilt: 0.28, color: 0xffd166, opacity: 0.42, speed: 0.0016 },
      { radius: 2.82, tilt: -0.46, color: 0xff5722, opacity: 0.3, speed: -0.0011 },
      { radius: 3.42, tilt: 0.62, color: 0xf43f83, opacity: 0.2, speed: 0.0008 },
    ];
    const rings: THREE.Mesh[] = [];
    for (const spec of ringSpecs) {
      const geometry = new THREE.TorusGeometry(spec.radius, 0.0055, 3, 240);
      const material = new THREE.MeshBasicMaterial({
        color: spec.color,
        transparent: true,
        opacity: spec.opacity,
      });
      const ring = new THREE.Mesh(geometry, material);
      ring.rotation.x = Math.PI / 2 + spec.tilt;
      ring.rotation.z = spec.tilt * 0.8;
      root.add(ring);
      rings.push(ring);
      disposables.push(geometry, material);
    }

    /* ── satellites / selectable nodes ───────────────────────── */
    const satellites: {
      mesh: THREE.Mesh;
      node: UniverseNode;
      ringIndex: number;
      angle: number;
      radius: number;
      speed: number;
      hover: number;
    }[] = [];

    NODES.forEach((node, i) => {
      const ringIndex = i % ringSpecs.length;
      const spec = ringSpecs[ringIndex]!;
      const geometry = new THREE.SphereGeometry(i % 3 === 0 ? 0.088 : 0.066, 18, 18);
      const material = new THREE.MeshStandardMaterial({
        color: node.color,
        emissive: node.color,
        emissiveIntensity: 1.5,
        metalness: 0.2,
        roughness: 0.35,
      });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.userData.nodeId = node.id;
      root.add(mesh);

      const angle = (i / NODES.length) * Math.PI * 2;
      satellites.push({
        mesh,
        node,
        ringIndex,
        angle,
        radius: spec.radius,
        speed: 0.00016 * (ringIndex % 2 === 0 ? 1 : -1.25) * (1 + i * 0.012),
        hover: 1,
      });
      disposables.push(geometry, material);
    });

    /* ── geometric shards ────────────────────────────────────── */
    const shards: THREE.Mesh[] = [];
    for (let i = 0; i < 16; i += 1) {
      const geometry = new THREE.IcosahedronGeometry(0.05 + Math.random() * 0.1, 0);
      const material = new THREE.MeshBasicMaterial({
        color: i % 3 === 0 ? 0xffd166 : i % 3 === 1 ? 0xff7939 : 0xf5d6a4,
        transparent: true,
        opacity: 0.26 + Math.random() * 0.25,
        wireframe: i % 2 === 0,
      });
      const shard = new THREE.Mesh(geometry, material);
      const radius = 2.1 + Math.random() * 2.4;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      shard.position.set(
        radius * Math.sin(phi) * Math.cos(theta),
        radius * Math.cos(phi) * 0.7,
        radius * Math.sin(phi) * Math.sin(theta) * 0.7,
      );
      shard.userData.spin = 0.0003 + Math.random() * 0.0012;
      root.add(shard);
      shards.push(shard);
      disposables.push(geometry, material);
    }

    /* ── particle field ──────────────────────────────────────── */
    const particleCount = coarse ? 150 : 340;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i += 1) {
      const r = 2.2 + Math.random() * 4.4;
      const t = Math.random() * Math.PI * 2;
      const p = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(p) * Math.cos(t);
      positions[i * 3 + 1] = r * Math.cos(p) * 0.72;
      positions[i * 3 + 2] = r * Math.sin(p) * Math.sin(t) * 0.75;
    }
    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const particleMaterial = new THREE.PointsMaterial({
      color: 0xffd166,
      size: 0.024,
      transparent: true,
      opacity: 0.45,
      sizeAttenuation: true,
      depthWrite: false,
    });
    const particles = new THREE.Points(particleGeometry, particleMaterial);
    root.add(particles);
    disposables.push(particleGeometry, particleMaterial);

    /* ── interaction ─────────────────────────────────────────── */
    const pointer = new THREE.Vector2(0, 0);
    const targetCamera = new THREE.Vector3(0, 0.55, 9.6);
    const raycaster = new THREE.Raycaster();
    let hovered: THREE.Mesh | null = null;
    let paused = false;

    const placeSatellites = () => {
      for (const sat of satellites) {
        const spec = ringSpecs[sat.ringIndex]!;
        const a = sat.angle;
        const x = Math.cos(a) * sat.radius;
        const z = Math.sin(a) * sat.radius;
        const tilt = spec.tilt;
        sat.mesh.position.set(x, z * Math.sin(tilt), z * Math.cos(tilt));
      }
    };
    placeSatellites();

    const onPointerMove = (event: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -(((event.clientY - rect.top) / rect.height) * 2 - 1);
      pointer.set(nx, ny);

      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(satellites.map((s) => s.mesh), false);
      const next = (hits[0]?.object as THREE.Mesh | undefined) ?? null;
      if (next !== hovered) {
        if (hovered) {
          const prev = satellites.find((s) => s.mesh === hovered);
          if (prev) prev.hover = 1;
        }
        hovered = next;
        const found = hovered ? satellites.find((s) => s.mesh === hovered) : null;
        if (found) found.hover = 2.1;
        renderer.domElement.style.cursor = hovered ? "pointer" : "grab";
      }
      if (!reducedMotion && !coarse) {
        targetCamera.x = nx * 0.9;
        targetCamera.y = 0.55 + ny * 0.6;
      }
    };

    const onClick = () => {
      if (!hovered) {
        setSelected(null);
        return;
      }
      const found = satellites.find((s) => s.mesh === hovered);
      if (found) setSelected(found.node);
    };

    const onLeave = () => {
      pointer.set(0, 0);
      targetCamera.x = 0;
      targetCamera.y = 0.55;
    };

    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerleave", onLeave);
    renderer.domElement.addEventListener("click", onClick);

    const onResize = () => {
      const w = mount.clientWidth;
      const h = mount.clientHeight;
      if (w === 0 || h === 0) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(mount);

    const visibility = new IntersectionObserver(
      (entries) => {
        paused = !entries[0]?.isIntersecting;
      },
      { threshold: 0.01 },
    );
    visibility.observe(mount);

    /* ── loop ────────────────────────────────────────────────── */
    const clock = new THREE.Clock();
    let frame = 0;

    const renderOnce = () => {
      root.rotation.y = 0.42;
      root.rotation.x = 0.06;
      renderer.render(scene, camera);
    };

    const animate = () => {
      frame = requestAnimationFrame(animate);
      if (paused || disposed) return;
      const t = clock.getElapsedTime();
      root.rotation.y += 0.0014;
      root.rotation.x = 0.06 + Math.sin(t * 0.14) * 0.03;
      wire.rotation.y = -t * 0.06;
      heart.rotation.x = t * 0.5;
      heart.rotation.y = t * 0.36;
      heart.scale.setScalar(1 + Math.sin(t * 1.4) * 0.1);
      particles.rotation.y = -t * 0.016;
      glow.material.opacity = 0.55 + Math.sin(t * 0.7) * 0.06;

      for (const sat of satellites) {
        sat.angle += sat.speed;
        const spec = ringSpecs[sat.ringIndex]!;
        const x = Math.cos(sat.angle) * sat.radius;
        const z = Math.sin(sat.angle) * sat.radius;
        sat.mesh.position.set(x, z * Math.sin(spec.tilt), z * Math.cos(spec.tilt));
        const s = sat.hover;
        sat.mesh.scale.x += (s - sat.mesh.scale.x) * 0.12;
        sat.mesh.scale.y = sat.mesh.scale.x;
        sat.mesh.scale.z = sat.mesh.scale.x;
      }

      rings.forEach((ring, i) => {
        const spec = ringSpecs[i];
        if (spec) ring.rotation.z += spec.speed * 0.6;
      });

      shards.forEach((shard, i) => {
        shard.rotation.x += shard.userData.spin as number;
        shard.rotation.y += (shard.userData.spin as number) * 0.7;
        shard.position.y += Math.sin(t * 0.5 + i) * 0.00035;
      });

      camera.position.x += (targetCamera.x - camera.position.x) * 0.04;
      camera.position.y += (targetCamera.y - camera.position.y) * 0.04;
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
    };

    setReady(true);
    if (reducedMotion) renderOnce();
    else animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerleave", onLeave);
      renderer.domElement.removeEventListener("click", onClick);
      resizeObserver.disconnect();
      visibility.disconnect();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentElement === mount) mount.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <div className="relative h-full w-full">
      <div
        ref={mountRef}
        className="h-full w-full"
        role="img"
        aria-label="An interactive 3D context universe: a metallic core orbited by personal, professional, document, project, AI, developer, business and research nodes."
      />

      {failed && <StaticUniverseFallback />}

      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center px-2 pb-1">
        <div className="pointer-events-auto w-full max-w-[19rem] rounded-lg border border-[rgba(255,247,239,0.1)] bg-[rgba(9,9,9,0.7)] p-3 backdrop-blur-xl">
          {selected ? (
            <div className="animate-fade-in">
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-[0.5rem] tracking-[0.2em] text-[#FFD166]">{selected.kind}</span>
                <button
                  onClick={() => setSelected(null)}
                  className="font-mono text-[0.5rem] tracking-[0.14em] text-[#8D7A75] transition-colors hover:text-[#FFF7EF]"
                >
                  CLOSE
                </button>
              </div>
              <p className="mt-1.5 text-[0.8125rem] font-medium text-[#FFF7EF]">{selected.label}</p>
              <p className="mt-1 text-[0.6875rem] leading-relaxed text-[#B9A29B]">{selected.detail}</p>
            </div>
          ) : (
            <p className="font-mono text-[0.5rem] leading-relaxed tracking-[0.14em] text-[#8D7A75]">
              {ready ? "8 ORBITAL NODES · SELECT ONE TO INSPECT" : "INITIALISING CONTEXT UNIVERSE"}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function StaticUniverseFallback() {
  return (
    <div className="absolute inset-0 grid place-items-center">
      <svg viewBox="0 0 100 100" className="h-full w-full max-w-[520px]" aria-hidden>
        <defs>
          <radialGradient id="omega-core" cx="50%" cy="45%">
            <stop offset="0%" stopColor="#FFD166" />
            <stop offset="55%" stopColor="#FF5722" />
            <stop offset="100%" stopColor="#1a1210" />
          </radialGradient>
        </defs>
        <ellipse cx="50" cy="50" rx="36" ry="13" fill="none" stroke="rgba(255,209,102,0.28)" strokeWidth="0.3" />
        <ellipse cx="50" cy="50" rx="30" ry="30" fill="none" stroke="rgba(255,87,34,0.16)" strokeWidth="0.25" />
        {FALLBACK_POSITIONS.map((p, i) => (
          <g key={i}>
            <line x1="50" y1="50" x2={p.x} y2={p.y} stroke="rgba(255,121,57,0.18)" strokeWidth="0.22" />
            <circle cx={p.x} cy={p.y} r="0.9" fill={i % 2 ? "#FFD166" : "#FF5722"} />
          </g>
        ))}
        <circle cx="50" cy="50" r="14" fill="url(#omega-core)" opacity="0.9" />
        <circle cx="50" cy="50" r="18" fill="none" stroke="rgba(255,121,57,0.35)" strokeWidth="0.4" />
      </svg>
    </div>
  );
}
