import { useEffect, useRef } from "react";
import "./AboutLetter.css";

const BASE = "/about/"; // the four PNGs live in public/about/
const LW = 560; // letter design size in px (see AboutLetter.css)
const LH = 540;

const ease = (t) => 1 - Math.pow(1 - t, 3);
const seg = (p, a, b) => ease(Math.min(1, Math.max(0, (p - a) / (b - a))));

function Defs() {
    return (
        <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
            <defs>
                {/* handmade paper: fibres + torn deckled edge */}
                <filter id="abl-paper" x="-5%" y="-5%" width="110%" height="110%">
                    <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="3" seed="2" result="f" />
                    <feColorMatrix in="f" type="matrix" values="0 0 0 0 .55 0 0 0 0 .45 0 0 0 0 .3 0 0 0 .22 0" result="t" />
                    <feComposite in="t" in2="SourceGraphic" operator="in" result="x" />
                    <feMerge result="m"><feMergeNode in="SourceGraphic" /><feMergeNode in="x" /></feMerge>
                    <feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="4" seed="7" result="w" />
                    <feDisplacementMap in="m" in2="w" scale="10" xChannelSelector="R" yChannelSelector="G" />
                </filter>
            </defs>
        </svg>
    );
}

function Seal() {
    return (
        <svg className="seal" viewBox="-40 -40 80 80" aria-hidden="true">
            <ellipse rx="32" ry="29" transform="rotate(20)" fill="#8f1f33" />
            <ellipse rx="29" ry="32" transform="rotate(-15)" fill="#7a1627" />
            <circle r="20" fill="none" stroke="#fff" strokeOpacity=".16" strokeWidth="2" />
            <path d="M0 -9C8 -9 11 -1 6 4C1 9 -7 7 -8 1C-9 -5 -3 -8 1 -5C4 -3 2 1 0 0M-12 6C-16 0 -12 -6 -6 -8M12 6C16 0 12 -6 6 -8" fill="none" stroke="#4a0b16" strokeWidth="1.8" strokeLinecap="round" opacity=".85" />
        </svg>
    );
}

/**
 * <AboutLetter photo="/photobooth/photo1.png" name="Bri" />
 * Scroll: the envelope opens, the letter slides out, then the letter moves to the
 * side (the plate slides away) so the whole About text and photo can be read.
 */
export default function AboutLetter({ photo, name = "Bri" }) {
    const wrap = useRef(null);
    const env = useRef(null);
    const scene = useRef(null);
    const closed = useRef(null);
    const flap = useRef(null);
    const clip = useRef(null);
    const card = useRef(null);
    const hint = useRef(null);

    useEffect(() => {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        let m = {};

        const measure = () => {
            const vw = window.innerWidth;
            const vh = window.innerHeight;
            const Bw = env.current.offsetWidth;
            const Bh = env.current.offsetHeight;
            const mobile = vw <= 820;
            const k0 = (Bw * 0.94) / LW; // letter size while inside the envelope
            let kf = Math.min(1, (mobile ? vw * 0.92 : vw * 0.5) / LW);
            kf = Math.min(kf, (vh * 0.88) / LH); // final size on screen
            const G = mobile ? 0 : vw * 0.34; // how far the plate slides left
            const Lx = mobile ? 0 : Math.min(vw * 0.2, vw / 2 - (LW * kf) / 2 - 24);
            m = { vh, Bh, mobile, k0, kf, G, Lx };
        };

        const render = (f, r, e, s) => {
            const { vh, Bh, mobile, k0, kf, G, Lx } = m;
            closed.current.style.opacity = 1 - f; // envelope opens: closed fades, flap rises
            flap.current.style.transform = `scaleY(${0.04 + 0.96 * f})`;
            flap.current.style.opacity = Math.min(1, f * 4);
            hint.current.style.opacity = Math.max(0, 1 - f * 3);

            const gx = mobile ? 0 : -G * e;
            const gy = mobile ? e * vh * 0.8 : 0;
            scene.current.style.transform = `translate(${gx}px,${gy}px)`;

            const k = k0 + (kf - k0) * e;
            const T0 = LH * k0; // hidden behind the pocket
            const T1 = T0 - (Bh + 0.4 * LH * k0); // pulled out of the envelope
            const Tf = (LH * kf - Bh) / 2; // centred on screen
            const T = T0 + (T1 - T0) * r + (Tf - T1) * e;
            card.current.style.transform = `translate(${-gx + Lx * e}px,${T - gy}px) scale(${k})`;
            clip.current.style.bottom = `${-e * vh * 1.5}px`; // un-clip once it is out
            card.current.style.setProperty("--s", s);
        };

        const update = () => {
            raf = 0;
            if (reduce) return render(1, 1, 1, 1);
            const r = wrap.current.getBoundingClientRect();
            const p = Math.min(1, Math.max(0, -r.top / (r.height - window.innerHeight)));
            render(seg(p, 0, 0.16), seg(p, 0.12, 0.42), seg(p, 0.5, 0.82), seg(p, 0.8, 1));
        };

        let raf = 0;
        const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
        const onResize = () => { measure(); onScroll(); };
        measure();
        update();
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onResize);
        return () => {
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("resize", onResize);
            if (raf) cancelAnimationFrame(raf);
        };
    }, []);

    return (
        <section className="letter-wrap" ref={wrap} id="about">
            <Defs />
            <div className="letter-stage">
                <div className="scene" ref={scene}>
                    <img className="plate" src={`${BASE}plate.png`} alt="" aria-hidden="true" />

                    <div className="env" ref={env}>
                        <img className="flap" ref={flap} src={`${BASE}env_open_flap.png`} alt="" aria-hidden="true" />
                        <img className="body" src={`${BASE}env_open_body.png`} alt="" aria-hidden="true" />

                        <div className="card-clip" ref={clip}>
                            <article className="card" ref={card}>
                                <div className="paper" />
                                <Seal />
                                <div className="inner">
                                    <h2 className="script">A little about me.</h2>
                                    <div className="row">
                                        <p>
                                            I'm a Computer Science student who enjoys bringing design and
                                            technology together. I love building interfaces that are useful,
                                            thoughtful, and full of personality.
                                        </p>
                                        <figure className="photo">
                                            <span className="tape" />
                                            {photo ? (
                                                <img src={photo} alt={`Portrait of ${name}`} />
                                            ) : (
                                                <div className="ph">Your photo</div>
                                            )}
                                            <figcaption>hi, it's me!</figcaption>
                                        </figure>
                                    </div>
                                    <p className="sign">With love, {name}</p>
                                </div>
                            </article>
                        </div>

                        {/* front pocket: the same image again, clipped, so the letter slides out from behind it */}
                        <img className="body pocket" src={`${BASE}env_open_body.png`} alt="" aria-hidden="true" />
                        <img className="closed" ref={closed} src={`${BASE}env_closed.png`} alt="" aria-hidden="true" />
                    </div>

                    <p className="hint" ref={hint}>Scroll to open</p>
                </div>
            </div>
        </section>
    );
}