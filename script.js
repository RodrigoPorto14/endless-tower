(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* Navbar: shadow on scroll + mobile toggle */
    const nav = document.querySelector(".nav");
    if (nav) {
        const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 10);
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });

        const toggle = nav.querySelector(".nav-toggle");
        toggle?.addEventListener("click", () => {
            const open = nav.classList.toggle("open");
            toggle.setAttribute("aria-expanded", open);
        });
    }

    /* Floating embers */
    const embers = document.querySelector(".embers");
    if (embers && !reduced) {
        const count = window.innerWidth < 760 ? 14 : 28;
        for (let i = 0; i < count; i++) {
            const s = document.createElement("span");
            const size = 2 + Math.round(Math.random() * 3);
            s.style.left = Math.random() * 100 + "%";
            s.style.width = s.style.height = size + "px";
            s.style.animationDuration = 9 + Math.random() * 12 + "s";
            s.style.animationDelay = -Math.random() * 20 + "s";
            s.style.setProperty("--drift", (Math.random() * 160 - 80).toFixed(0) + "px");
            embers.appendChild(s);
        }
    }

    /* Reveal on scroll */
    const reveals = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window && !reduced) {
        const io = new IntersectionObserver((entries) => {
            entries.forEach((e) => {
                if (e.isIntersecting) {
                    e.target.classList.add("in");
                    io.unobserve(e.target);
                }
            });
        }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
        reveals.forEach((el) => io.observe(el));
    } else {
        reveals.forEach((el) => el.classList.add("in"));
    }

    /* Card mouse-follow glow */
    document.querySelectorAll(".card").forEach((card) => {
        card.addEventListener("pointermove", (e) => {
            const r = card.getBoundingClientRect();
            card.style.setProperty("--mx", e.clientX - r.left + "px");
            card.style.setProperty("--my", e.clientY - r.top + "px");
        });
    });

    /* Count-up stats */
    const nums = document.querySelectorAll("[data-count]");
    if (nums.length && "IntersectionObserver" in window && !reduced) {
        const io = new IntersectionObserver((entries) => {
            entries.forEach((e) => {
                if (!e.isIntersecting) return;
                const el = e.target;
                const end = +el.dataset.count;
                const suffix = el.dataset.suffix || "";
                const t0 = performance.now();
                const dur = 1200;
                const tick = (t) => {
                    const p = Math.min((t - t0) / dur, 1);
                    el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + suffix;
                    if (p < 1) requestAnimationFrame(tick);
                };
                requestAnimationFrame(tick);
                io.unobserve(el);
            });
        }, { threshold: 0.6 });
        nums.forEach((el) => io.observe(el));
    }

    /* Lightbox gallery */
    const shots = [...document.querySelectorAll(".shot")];
    const lb = document.querySelector(".lightbox");
    if (shots.length && lb) {
        const img = lb.querySelector("img");
        const cap = lb.querySelector("figcaption");
        let idx = 0;
        let lastFocus = null;

        const show = (i) => {
            idx = (i + shots.length) % shots.length;
            const src = shots[idx].querySelector("img");
            img.src = src.src;
            img.alt = src.alt;
            cap.textContent = shots[idx].querySelector("figcaption")?.firstChild.textContent.trim() || src.alt;
        };
        const open = (i) => {
            lastFocus = document.activeElement;
            show(i);
            lb.classList.add("open");
            lb.setAttribute("aria-hidden", "false");
            document.body.style.overflow = "hidden";
            lb.querySelector(".lb-close").focus();
        };
        const close = () => {
            lb.classList.remove("open");
            lb.setAttribute("aria-hidden", "true");
            document.body.style.overflow = "";
            lastFocus?.focus();
        };

        shots.forEach((s, i) => {
            s.addEventListener("click", () => open(i));
            s.addEventListener("keydown", (e) => {
                if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(i); }
            });
        });
        lb.querySelector(".lb-close").addEventListener("click", close);
        lb.querySelector(".lb-prev").addEventListener("click", () => show(idx - 1));
        lb.querySelector(".lb-next").addEventListener("click", () => show(idx + 1));
        lb.addEventListener("click", (e) => { if (e.target === lb) close(); });
        document.addEventListener("keydown", (e) => {
            if (!lb.classList.contains("open")) return;
            if (e.key === "Escape") close();
            if (e.key === "ArrowLeft") show(idx - 1);
            if (e.key === "ArrowRight") show(idx + 1);
        });
    }
})();
