import { useEffect } from "react";
import { Link } from "wouter";
import { PORTFOLIO_WORKS } from "@/const";
import { coverUrl, getYoutubeId } from "@/lib/workMedia";

const background = "#f3eb8c";
const edgeFade =
  "linear-gradient(90deg, transparent, #000 2%, #000 98%, transparent), linear-gradient(transparent, #000 4%, #000 96%, transparent)";

export default function PruebaMatts() {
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

  return (
    <main id="main" className="portfolio min-h-screen text-[#231f17]" style={{ background }}>
      <header className="mx-auto flex w-[90%] max-w-6xl items-center justify-between gap-4 border-b border-black/25 py-5 text-sm">
        <Link href="/work" className="underline-offset-4 hover:underline">← Trabajos</Link>
        <span className="font-semibold uppercase tracking-widest">Matt’s</span>
      </header>

      <section className="mx-auto w-[90%] max-w-6xl py-16 sm:py-24" aria-labelledby="matts-title">
        <h1
          id="matts-title"
          className="max-w-5xl font-extrabold uppercase tracking-tight"
          style={{ fontFamily: "var(--display)", fontSize: "clamp(3.5rem, 11vw, 9.5rem)", lineHeight: 0.86 }}
        >
          {work.fulltitle}
        </h1>
        <p className="mt-6 text-sm font-semibold">{work.category} · {work.year}</p>
        <p className="mt-6 max-w-2xl text-base leading-relaxed sm:text-lg">{work.description}</p>
      </section>

      {slides.length > 0 && (
        <section className="mx-auto w-full max-w-6xl pb-12 sm:pb-20" aria-labelledby="matts-process">
          <h2 id="matts-process" className="mx-auto w-[90%] border-t border-black/25 pt-5 text-sm font-semibold uppercase tracking-widest">
            Cómo lo pensamos
          </h2>
          <div className="mt-6 grid gap-3 sm:gap-6">
            {slides.map((slide, index) => (
              <figure className="m-0 isolate" key={`${index}-${slide}`} style={{ background }}>
                <img
                  src={coverUrl(slide)}
                  alt={`Proceso creativo de Matt’s, lámina ${index + 1} de ${slides.length}`}
                  className="block h-auto w-full"
                  loading="lazy"
                  decoding="async"
                  style={{ mixBlendMode: "darken", maskImage: edgeFade, maskComposite: "intersect" }}
                />
              </figure>
            ))}
          </div>
        </section>
      )}

      {videoId && (
        <section className="mx-auto w-[90%] max-w-6xl pb-16 sm:pb-24" aria-labelledby="matts-film">
          <h2 id="matts-film" className="mb-6 border-t border-black/25 pt-5 text-sm font-semibold uppercase tracking-widest">
            El film
          </h2>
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
    </main>
  );
}
