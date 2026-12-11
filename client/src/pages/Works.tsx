import { coverUrl } from "@/lib/workMedia";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Link } from "wouter";
import {
  WORK_SECTIONS,
  getSectionWorks,
  type WorkSection,
} from "@/lib/workSections";
import SiteLayout from "@/components/SiteLayout";
// A lightweight poster is visible first. Only visible covers download and play video.
function CoverMotion({ src }: { src: string }) {
  const host = useRef<HTMLSpanElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [active, setActive] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!host.current || !("IntersectionObserver" in window)) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let inView = false;
    const update = () => setActive(inView && !motion.matches);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      update();
    }, { threshold: 0.01 });
    observer.observe(host.current);
    motion.addEventListener("change", update);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    if (active) video.current?.play().catch(() => {});
    else video.current?.pause();
  }, [active]);

  return (
    <span className="cover-motion" ref={host} aria-hidden="true">
      {(active || playing) && (
        <video
          ref={video}
          src={src}
          preload="none"
          muted
          playsInline
          loop
          className={active && playing ? "is-playing" : undefined}
          onPlaying={() => setPlaying(true)}
          onError={() => setPlaying(false)}
        />
      )}
    </span>
  );
}

const filters = ["Todos", "Diseño", "Redacción", "Acción"];
function Works({ section = "work" }: { section?: WorkSection }) {
  const config = WORK_SECTIONS[section];
  const sectionWorks = getSectionWorks(section);
  const sectionFilters = filters.filter(
    f => f === "Todos" || sectionWorks.some(w => w.category.includes(f))
  );
  const [failedImages, setFailedImages] = useState<Set<number>>(new Set());
  const [filter, setFilter] = useState("Todos");
  const works = sectionWorks.filter(
    w => filter === "Todos" || w.category.includes(filter)
  );
  return (
    <SiteLayout className="works-page">
      <section className="works-heading">
        <span className="eyebrow">
          {config.eyebrow} / {String(sectionWorks.length).padStart(2, "0")}{" "}
          PROYECTOS
        </span>
        <h1>
          {config.title}
          <br />
          <span>{config.subtitle}</span><span className="puntoFinal">.</span>
        </h1>
        <p>{config.description}</p>
      </section>
      {/* <div className="work-toolbar">
        <div className="work-filters" aria-label="Filtrar trabajos">
          {sectionFilters.map(f => (
            <button
              key={f}
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
            >
              {f}
            </button>
          ))}
        </div> 
        <span aria-live="polite">
          {String(works.length).padStart(2, "0")} trabajos
        </span>
      </div>*/}
      <section className="poster-wall" aria-label="Proyectos">
        {works.map((work, index) => (
          <Link
            key={work.id}
            href={work.link}
            className="work-poster"
            style={
              {
                "--tilt": `${[-3, 2, -1.5, 2.5][index % 4]}deg`,
              } as CSSProperties
            }
          >
            <div className="poster-pin" aria-hidden="true" />
            <div className="poster-topline">
              <span>IDEA Nº {String(work.id).padStart(2, "0")}</span>
              <span>{work.year}</span>
            </div>
            <div className={
              work.coverVideo || /\.gif(?:[?#]|$)/i.test(work.image)
                ? "poster-image poster-image-animated"
                : "poster-image"
            }>
              {failedImages.has(work.id) ? (
                <div className="poster-fallback">
                  <span>{String(work.id).padStart(2, "0")}</span>
                  <strong>{work.fulltitle}</strong>
                  <small>Vista previa no disponible · Ver proyecto</small>
                </div>
              ) : (
                <img
                  src={coverUrl(work.image)}
                  alt={work.title}
                  loading={index < 2 ? "eager" : "lazy"}
                  decoding="async"
                  fetchPriority={index === 0 ? "high" : undefined}
                  onError={() =>
                    setFailedImages(previous => new Set(previous).add(work.id))
                  }
                />
              )}
              {work.coverVideo && <CoverMotion src={coverUrl(work.coverVideo)} />}
            </div>
            <div className="poster-caption">
              <h2>{work.fulltitle}</h2>
              <span>{work.category}</span>
            </div>
          </Link>
        ))}
      </section>
      <section className="work-end">
        <span>¿LA PRÓXIMA IDEA?</span>
        <Link href="/contact">La podemos pensar juntos.</Link>
      </section>
    </SiteLayout>
  );
}

export function Ideas() {
  return <Works key="ideas" section="ideas" />;
}

export default function SelectedWorks() {
  return <Works key="work" section="work" />;
}
