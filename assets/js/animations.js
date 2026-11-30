/* Motion system: Lenis + GSAP/ScrollTrigger, loader, cursor, nav, scene staging. */
window.FahadAnim = (function () {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
  const $ = (s, c = document) => c.querySelector(s),
    $$ = (s, c = document) => [...c.querySelectorAll(s)];
  let lenis = null;
  const STAGES = {
    hero: { x: 0, s: 1, z: 9, orbit: 0 },
    about: { x: 3, s: 0.85, z: 9, orbit: 0 },
    education: { x: -4.3, s: 0.5, z: 10, orbit: 0 },
    skills: { x: 0, s: 0.9, z: 11.5, orbit: 1 },
    projects: { x: 4.6, s: 0.4, z: 11, orbit: 0 },
    contact: { x: 0, s: 1.5, z: 8, orbit: 0 },
  };
  const INFO = [
    "Semantic structure and accessible markup.",
    "Layout, responsive systems, transitions and animation.",
    "DOM logic and interactive behaviour.",
    "Rapid responsive layouts with the grid system.",
    "Interfaces that adapt from phone to desktop.",
    "Wireframes, prototypes and interface design.",
    "Structuring clear, usable interactions.",
    "Turning designs into working interfaces.",
  ];

  function split(el) {
    const t = el.textContent.trim();
    el.innerHTML = [...t]
      .map((c) =>
        c === " "
          ? " "
          : '<span class="ch" aria-hidden="true"><i>' + c + "</i></span>",
      )
      .join("");
    el.setAttribute("aria-label", t);
    return $$(".ch i", el);
  }
  function smooth() {
    if (reduce || !window.Lenis) return;
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    lenis.on("scroll", (e) => {
      ScrollTrigger.update();
      FahadScene.setVel(e.velocity);
    });
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  function loader(done) {
    const l = $("#loader"),
      nm = $("#ldName");
    split(nm);
    if (reduce) {
      l.remove();
      done();
      return;
    }
    if (lenis) lenis.stop();
    gsap
      .timeline({
        onComplete: () => {
          l.remove();
          if (lenis) lenis.start();
          done();
        },
      })
      .from(".ld-line", { scaleX: 0, duration: 0.9, ease: "expo.inOut" })
      .from(
        "#ldName .ch i",
        { yPercent: 110, stagger: 0.05, duration: 0.8, ease: "expo.out" },
        0.15,
      )
      .from(".ld-sub", { opacity: 0, duration: 0.6 }, 0.55)
      .to(
        l,
        { clipPath: "inset(0 0 100% 0)", duration: 1, ease: "expo.inOut" },
        "+=.2",
      );
  }
  function heroIn() {
    const c = [];
    $$("[data-hero]").forEach((el) => c.push(...split(el)));
    if (reduce) return;
    gsap.from(c, {
      yPercent: 115,
      duration: 1.5,
      ease: "expo.out",
      stagger: 0.045,
    });
    gsap.from(".hero-meta > *, .hero-top", {
      opacity: 0,
      y: 24,
      duration: 1.1,
      ease: "power3.out",
      stagger: 0.12,
      delay: 0.5,
    });
    gsap.from(".nav", {
      yPercent: -100,
      opacity: 0,
      duration: 1.1,
      ease: "power3.out",
      delay: 0.6,
    });
    if (fine) {
      const qx = gsap.quickTo(".hero-title", "x", {
          duration: 1,
          ease: "power3",
        }),
        qy = gsap.quickTo(".hero-title", "y", { duration: 1, ease: "power3" });
      addEventListener(
        "pointermove",
        (e) => {
          qx((e.clientX / innerWidth - 0.5) * -30);
          qy((e.clientY / innerHeight - 0.5) * -16);
        },
        { passive: true },
      );
    }
  }
  function cursor() {
    if (!fine || reduce) return;
    document.body.classList.add("has-cursor");
    const dot = $(".c-dot"),
      ring = $(".c-ring");
    gsap.set([dot, ring], { xPercent: -50, yPercent: -50 });
    const dx = gsap.quickTo(dot, "x", { duration: 0.08 }),
      dy = gsap.quickTo(dot, "y", { duration: 0.08 });
    const rx = gsap.quickTo(ring, "x", { duration: 0.5, ease: "power3" }),
      ry = gsap.quickTo(ring, "y", { duration: 0.5, ease: "power3" });
    addEventListener(
      "pointermove",
      (e) => {
        dx(e.clientX);
        dy(e.clientY);
        rx(e.clientX);
        ry(e.clientY);
      },
      { passive: true },
    );
    document.addEventListener("pointerover", (e) => {
      const t = e.target.closest("a,button,[data-cursor]"),
        v = e.target.closest('[data-cursor="view"]');
      document.body.classList.toggle("cur-view", !!v);
      document.body.classList.toggle("cur-link", !!t && !v);
    });
    $$("[data-magnetic]").forEach((el) => {
      const mx = gsap.quickTo(el, "x", { duration: 0.6, ease: "power3" }),
        my = gsap.quickTo(el, "y", { duration: 0.6, ease: "power3" });
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        mx((e.clientX - r.left - r.width / 2) * 0.3);
        my((e.clientY - r.top - r.height / 2) * 0.3);
      });
      el.addEventListener("pointerleave", () => {
        mx(0);
        my(0);
      });
    });
  }
  function nav() {
    const navEl = $("#nav"),
      btn = $("#menuBtn"),
      menu = $("#menu");
    addEventListener(
      "scroll",
      () => navEl.classList.toggle("scrolled", scrollY > 60),
      { passive: true },
    );
    const setMenu = (o) => {
      menu.classList.toggle("open", o);
      btn.setAttribute("aria-expanded", o);
      btn.setAttribute("aria-label", o ? "Close menu" : "Open menu");
      menu.setAttribute("aria-hidden", !o);
      if (lenis) o ? lenis.stop() : lenis.start();
      document.body.style.overflow = !lenis && o ? "hidden" : "";
    };
    btn.addEventListener("click", () =>
      setMenu(!menu.classList.contains("open")),
    );
    addEventListener("keydown", (e) => {
      if (e.key === "Escape") setMenu(false);
    });
    $$('a[href^="#"]').forEach((a) =>
      a.addEventListener("click", (e) => {
        const id = a.getAttribute("href");
        e.preventDefault();
        if (id === "#") return;
        const t = $(id);
        if (!t) return;
        setMenu(false);
        if (lenis)
          lenis.scrollTo(t, {
            duration: 1.5,
            easing: (x) => 1 - Math.pow(1 - x, 4),
          });
        else t.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
      }),
    );
    $$("main section[id]").forEach((s) =>
      ScrollTrigger.create({
        trigger: s,
        start: "top 50%",
        end: "bottom 50%",
        onToggle: (self) => {
          if (!self.isActive) return;
          $$(".nav-links a").forEach((a) => {
            if (a.getAttribute("href") === "#" + s.id)
              a.setAttribute("aria-current", "true");
            else a.removeAttribute("aria-current");
          });
        },
      }),
    );
  }
  function scroll() {
    $$("[data-stage]").forEach((s) =>
      ScrollTrigger.create({
        trigger: s,
        start: "top 55%",
        end: "bottom 55%",
        onToggle: (self) => {
          if (self.isActive) FahadScene.stage(STAGES[s.dataset.stage]);
        },
      }),
    );
    if (reduce) return;
    gsap.to("#progress", {
      scaleX: 1,
      ease: "none",
      scrollTrigger: { start: 0, end: "max", scrub: 0.2 },
    });
    gsap.to(".hero-title", {
      yPercent: -25,
      opacity: 0.15,
      ease: "none",
      scrollTrigger: {
        trigger: "#home",
        start: "top top",
        end: "bottom top",
        scrub: true,
      },
    });
    $$("[data-split]").forEach((el) => {
      const c = split(el);
      gsap.set(c, { yPercent: 110 });
      ScrollTrigger.create({
        trigger: el,
        start: "top 88%",
        once: true,
        onEnter: () =>
          gsap.to(c, {
            yPercent: 0,
            duration: 1.1,
            ease: "expo.out",
            stagger: 0.03,
          }),
      });
    });
    gsap.set("[data-fade]", { opacity: 0, y: 40 });
    ScrollTrigger.batch("[data-fade]", {
      start: "top 90%",
      once: true,
      onEnter: (b) =>
        gsap.to(b, {
          opacity: 1,
          y: 0,
          duration: 1,
          ease: "power3.out",
          stagger: 0.12,
        }),
    });
    gsap.fromTo(
      ".tl-line i",
      { scaleY: 0 },
      {
        scaleY: 1,
        ease: "none",
        scrollTrigger: {
          trigger: ".timeline",
          start: "top 70%",
          end: "bottom 70%",
          scrub: true,
        },
      },
    );
    $$(".proj").forEach((p) => {
      const f = $(".frame", p);
      gsap.fromTo(
        f,
        { clipPath: "inset(18% 12% 18% 12%)", scale: 0.88, rotationX: 12 },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          scale: 1,
          rotationX: 0,
          ease: "none",
          scrollTrigger: {
            trigger: p,
            start: "top 85%",
            end: "top 25%",
            scrub: true,
          },
        },
      );
      gsap.to($("em", p), {
        y: -60,
        ease: "none",
        scrollTrigger: { trigger: p, scrub: true },
      });
      if (!fine) return;
      const ry = gsap.quickTo(f, "rotationY", {
          duration: 0.8,
          ease: "power3",
        }),
        rx = gsap.quickTo(f, "rotationX", { duration: 0.8, ease: "power3" });
      p.addEventListener("pointermove", (e) => {
        const r = p.getBoundingClientRect();
        ry(((e.clientX - r.left) / r.width - 0.5) * 14);
        rx(((e.clientY - r.top) / r.height - 0.5) * -10);
      });
      p.addEventListener("pointerleave", () => {
        ry(0);
        rx(0);
      });
    });
  }
  function skills() {
    const info = $("#skillInfo");
    $$("#skillList button").forEach((b) => {
      const i = +b.dataset.i,
        on = () => {
          FahadScene.focus(i);
          info.textContent = INFO[i];
        },
        off = () => FahadScene.focus(-1);
      b.addEventListener("pointerenter", on);
      b.addEventListener("focus", on);
      b.addEventListener("pointerleave", off);
      b.addEventListener("blur", off);
    });
  }
  function init() {
    gsap.registerPlugin(ScrollTrigger);
    smooth();
    cursor();
    nav();
    scroll();
    skills();
    loader(heroIn);
    setTimeout(() => {
      const l = $("#loader");
      if (l) {
        l.remove();
        if (lenis) lenis.start();
      }
    }, 6000); // safety net
  }
  return { init };
})();
