import SiteLayout from "@/components/SiteLayout";
import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { PORTFOLIO_WORKS } from "@/const";
import { coverUrl, getYoutubeId } from "@/lib/workMedia";

import "./prueba-matts.css";

const motionBySlide: Record<string, string> = {
  XxI3Ll0: "left",
  arsX0KC: "right",
  "1sJKSKl": "left",
  Tgr4DKy: "unroll",
  zEgCjfC: "unroll",
  lrl72vO: "drop",
  K06PHq3: "drop",
  gCSZ3p7: "pour",
};

const localSlides = new Set(["XxI3Ll0","arsX0KC","egoLNoN","XyOjt9r","1sJKSKl","Tgr4DKy","tfTycxp","zEgCjfC","lrl72vO","K06PHq3","gCSZ3p7"]);

const background = "#f3eb8c";
const edgeFade =
  "linear-gradient(90deg, transparent, #000 2%, #000 98%, transparent), linear-gradient(transparent, #000 4%, #000 96%, transparent)";

function ProcessSlide({ slide, index, total }: { slide: string; index: number; total: number }) {
  const figure = useRef<HTMLElement>(null);
  const artwork = useRef<HTMLImageElement>(null);
  const [observing, setObserving] = useState(false);
  const [visible, setVisible] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const id = slide.split(/[?#]/)[0].split("/").pop()?.split(".")[0] ?? "";
  const motion = motionBySlide[id] ?? "fade";
  const src = coverUrl(localSlides.has(id) ? `images/matts-proceso/${id}.webp` : slide);

  useEffect(() => {
    const element = figure.current;
    if (artwork.current?.complete && artwork.current.naturalWidth > 0) {
      setLoaded(true);
    }
    if (!element || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(([entry]) => {
      // Wait until the animation can actually be seen; reset after leaving the screen.
      if (!entry.isIntersecting) setVisible(false);
      else if (entry.intersectionRatio >= 0.25) setVisible(true);
    }, { threshold: [0, 0.25] });
    observer.observe(element);
    setObserving(true);
    return () => observer.disconnect();
  }, []);

  return (
    <figure
      ref={figure}
      className="matts-slide m-0 isolate"
      data-motion={motion}
      data-observing={observing}
      data-revealed={visible && loaded}
      style={{ background }}
    >
      <img
        ref={artwork}
        src={src}
        alt={`Proceso creativo de Matt’s, lámina ${index + 1} de ${total}`}
        className="matts-slide-art"
        loading="lazy"
        decoding="async"
        onLoad={() => setLoaded(true)}
        style={{ maskImage: edgeFade, maskComposite: "intersect" }}
      />
      {motion === "pour" && (
        <img className="matts-pour-bottle" src={src} alt="" aria-hidden="true" loading="lazy" />
      )}
    </figure>
  );
}

export default function PruebaMatts() {
  const [reducedMotion, setReducedMotion] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  const [motionOverride, setMotionOverride] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReducedMotion(query.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
    const robots = document.createElement("meta");
    robots.name = "robots";
    robots.content = "noindex";
    document.head.appendChild(robots);
    return () => robots.remove();
  }, []);

  const work = PORTFOLIO_WORKS.find(item => item.slug === "hablaConLaBocaLlena");
  if (!work) return null;

  const slides = (work.how?.slides ?? []).map(slide => slide.trim()).filter(Boolean);
  const videoId = getYoutubeId(work.youtube);
  // Insert the film after the concept logo, even if other slides are added above it.
  const logoIndex = slides.findIndex(slide => /(?:^|\/)tfTycxp\.png(?:[?#]|$)/.test(slide));
  const filmPosition = videoId && logoIndex >= 0 ? logoIndex + 1 : slides.length;

  const renderSlides = (from: number, to: number) =>
    slides.slice(from, to).map((slide, offset) => (
      <ProcessSlide key={`${from + offset}-${slide}`} slide={slide} index={from + offset} total={slides.length} />
    ));

  return (
    <SiteLayout className="detail-workTitles">
      <div className="text-[#231f17]" data-matts-motion={!reducedMotion || motionOverride ? "on" : "off"} style={{ background }}>
        <div className="container py-8">
          <Link href="/work" className="text-gray-600 transition-colors hover:text-black">
            Volver a Trabajos
          </Link>
        </div>

        <section className="container pb-16 sm:pb-24" aria-labelledby="matts-title">
          <h1 id="matts-title" className="max-w-3xl">
            <span className="titlework mb-6 block">{work.title}</span>
            <span className="subtitlework block">
              {work.subtitle}<span className="finaltitlework">{work.finaltitle}</span>
            </span>
          </h1>
          <div className="mt-6 flex items-center gap-6 text-gray-600">
            <span>{work.year}</span>
            <span className="h-1 w-1 rounded-full bg-gray-400" />
            <span>{work.category}</span>
          </div>
          <p className="mt-6 max-w-2xl text-base leading-relaxed sm:text-lg">{work.description}</p>
          {reducedMotion && slides.length > 0 && (
            <button
              type="button"
              className="mt-5 min-h-11 rounded-full border border-black/35 px-4 text-sm font-semibold"
              onClick={() => setMotionOverride(value => !value)}
            >
              {motionOverride ? "Desactivar animaciones" : "Activar animaciones"}
            </button>
          )}
        </section>

        {slides.length > 0 && (
          <section className="mx-auto w-full max-w-6xl pb-12 sm:pb-20" aria-label="Proceso creativo de Matt’s">
            <div className="grid gap-3 sm:gap-6">
              {renderSlides(0, filmPosition)}
            </div>
          </section>
        )}

        {videoId && (
          <section className="mx-auto w-[90%] max-w-6xl pb-16 sm:pb-24" aria-label="Video de la campaña">
            <iframe
              className="block aspect-video w-full bg-black"
              src={`https://www.youtube.com/embed/${videoId}`}
              title={`${work.fulltitle} — Film`}
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          </section>
        )}

        {filmPosition < slides.length && (
          <section className="mx-auto grid w-full max-w-6xl gap-3 pb-12 sm:gap-6 sm:pb-20" aria-label="Continuación del proceso creativo">
            {renderSlides(filmPosition, slides.length)}
          </section>
        )}
      </div>
    </SiteLayout>
  );
}
