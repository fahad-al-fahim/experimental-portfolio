/* Three.js scene: wireframe shell + metal knot "core", orbiting skill nodes, dust.
   Exposes window.FahadScene. Safe no-op if WebGL/THREE is unavailable. */
window.FahadScene = (function () {
  const noop = () => {};
  const api = {
    state: { x: 0, s: 1, z: 9, orbit: 0 },
    init: noop,
    stage: noop,
    focus: noop,
    setVel: noop,
  };
  const mobile = innerWidth < 800,
    reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mouse = { x: 0, y: 0 },
    cur = { x: 0, y: 0 };
  let renderer,
    scene,
    camera,
    rig,
    core,
    knot,
    shell,
    ring,
    orbit,
    dust,
    nodes = [],
    focused = -1,
    vel = 0,
    boost = 0,
    spin = 0,
    running = false,
    clock;

  api.init = function (canvas) {
    if (!window.THREE) {
      return;
    }
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: !mobile,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch (e) {
      document.documentElement.classList.add("no-webgl");
      return;
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.5 : 2));
    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x080909, 0.045);
    camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.z = 9;
    clock = new THREE.Clock();
    rig = new THREE.Group();
    scene.add(rig);
    const AC = 0x7fd6d0;
    core = new THREE.Group();
    rig.add(core);
    shell = new THREE.Mesh(
      new THREE.IcosahedronGeometry(2.1, mobile ? 1 : 2),
      new THREE.MeshBasicMaterial({
        color: AC,
        wireframe: true,
        transparent: true,
        opacity: 0.2,
      }),
    );
    knot = new THREE.Mesh(
      new THREE.TorusKnotGeometry(
        0.85,
        0.24,
        mobile ? 90 : 180,
        mobile ? 10 : 22,
        2,
        3,
      ),
      new THREE.MeshStandardMaterial({
        color: 0xdde4e2,
        metalness: 0.92,
        roughness: 0.22,
      }),
    );
    ring = new THREE.Mesh(
      new THREE.TorusGeometry(3, 0.006, 6, 160),
      new THREE.MeshBasicMaterial({
        color: AC,
        transparent: true,
        opacity: 0.55,
      }),
    );
    ring.rotation.x = 1.2;
    core.add(shell, knot, ring);
    scene.add(new THREE.AmbientLight(0xffffff, 0.35));
    const l1 = new THREE.PointLight(AC, 2.2, 30);
    l1.position.set(4, 3, 5);
    const l2 = new THREE.PointLight(0xfff2e6, 1.4, 30);
    l2.position.set(-5, -2, 4);
    scene.add(l1, l2);
    // skill nodes on a fibonacci sphere, each wired to the core
    orbit = new THREE.Group();
    rig.add(orbit);
    for (let i = 0; i < 8; i++) {
      const y = 1 - (i / 7) * 2,
        r = Math.sqrt(1 - y * y),
        th = i * 2.39996,
        R = 3.5;
      const base = new THREE.Vector3(
        Math.cos(th) * r * R,
        y * R,
        Math.sin(th) * r * R,
      );
      const m = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.16),
        new THREE.MeshBasicMaterial({ color: 0xf2f2ee }),
      );
      const g = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(),
        base,
      ]);
      const ln = new THREE.Line(
        g,
        new THREE.LineBasicMaterial({
          color: AC,
          transparent: true,
          opacity: 0.12,
        }),
      );
      m.position.copy(base);
      orbit.add(m, ln);
      nodes.push({ m, ln, base, f: 0 });
    }
    // dust
    const n = mobile ? 250 : 900,
      p = new Float32Array(n * 3);
    for (let i = 0; i < n * 3; i++)
      p[i] = (Math.random() - 0.5) * (i % 3 === 2 ? 24 : 30);
    const dg = new THREE.BufferGeometry();
    dg.setAttribute("position", new THREE.BufferAttribute(p, 3));
    dust = new THREE.Points(
      dg,
      new THREE.PointsMaterial({
        color: 0x969a96,
        size: 0.03,
        transparent: true,
        opacity: 0.5,
        depthWrite: false,
      }),
    );
    scene.add(dust);
    resize();
    addEventListener("resize", resize);
    addEventListener(
      "pointermove",
      (e) => {
        mouse.x = (e.clientX / innerWidth) * 2 - 1;
        mouse.y = (e.clientY / innerHeight) * 2 - 1;
      },
      { passive: true },
    );
    addEventListener(
      "pointerdown",
      () => {
        boost = 1.2;
      },
      { passive: true },
    );
    document.addEventListener("visibilitychange", () =>
      document.hidden ? stop() : start(),
    );
    addEventListener("pagehide", dispose);
    start();
  };
  function resize() {
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
  }
  function start() {
    if (running || !renderer) return;
    running = true;
    clock.start();
    loop();
  }
  function stop() {
    running = false;
  }
  function loop() {
    if (!running) return;
    requestAnimationFrame(loop);
    const t = clock.getElapsedTime(),
      st = api.state,
      k = reduce ? 0 : 1;
    cur.x += (mouse.x - cur.x) * 0.05;
    cur.y += (mouse.y - cur.y) * 0.05;
    vel *= 0.92;
    boost *= 0.94;
    const b = Math.min(Math.abs(vel) * 0.04 + boost, 1);
    spin += vel * 0.0008;
    rig.position.x = mobile ? 0 : st.x;
    rig.scale.setScalar(st.s * (mobile ? 0.8 : 1));
    camera.position.set(cur.x * 0.9, -cur.y * 0.55, st.z);
    camera.lookAt(0, 0, 0);
    core.rotation.y = t * 0.12 * k + cur.x * 0.7 + spin;
    core.rotation.x = cur.y * 0.4;
    knot.rotation.set(t * 0.25 * k, t * 0.18 * k, 0);
    ring.rotation.z = t * 0.1 * k;
    shell.scale.setScalar(1 + b * 0.18);
    shell.material.opacity = 0.2 + b * 0.25;
    orbit.visible = st.orbit > 0.01;
    orbit.scale.setScalar(0.001 + st.orbit);
    orbit.rotation.y = t * 0.12 * k;
    nodes.forEach((o, i) => {
      const tg = i === focused ? 1 : 0;
      o.f += (tg - o.f) * 0.1;
      o.m.position.copy(o.base).multiplyScalar(1 + o.f * 0.18);
      o.m.scale.setScalar(1 + o.f * 1.8);
      o.m.rotation.y = t;
      o.ln.scale.setScalar(1 + o.f * 0.18);
      o.ln.material.opacity = 0.12 + o.f * 0.8;
    });
    dust.rotation.y = t * 0.01 * k + spin;
    dust.position.y = window.scrollY * 0.0008;
    renderer.render(scene, camera);
  }
  function dispose() {
    stop();
    scene &&
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) o.material.dispose();
      });
    renderer && renderer.dispose();
  }
  api.stage = function (s) {
    gsap.to(
      api.state,
      Object.assign(
        { duration: 1.6, ease: "power3.inOut", overwrite: true },
        s,
      ),
    );
  };
  api.focus = function (i) {
    focused = i;
  };
  api.setVel = function (v) {
    vel = v;
  };
  return api;
})();
