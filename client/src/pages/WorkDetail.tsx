import {
  Dialog, DialogTrigger, DialogContent, DialogTitle, DialogDescription, DialogClose,
} from "@/components/ui/dialog";
import { coverUrl, getYoutubeId } from "@/lib/workMedia";
import {
  WORK_SECTIONS,
  getWorkSection,
  getSectionWorks,
} from "@/lib/workSections";
import { SiteHeader, SiteFooter } from "@/components/SiteLayout";
import { Link, useParams } from "wouter";
import { PORTFOLIO_WORKS } from "@/const";
import { useEffect } from "react";
import ProjectGallery from "@/components/ProjectGallery";

/**
 * Design Philosophy: Creative Portfolio - Inspired by Marga Peces
 * - Light/white background
 * - Full-width work showcase
 * - Clean typography
 */

export default function WorkDetail() {
  const params = useParams();
  const slug = params.slug;

  const work = PORTFOLIO_WORKS.find(w => w.slug === slug);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  useEffect(() => {
    scrollToTop();
  }, [slug]);

  if (!work) {
    return (
      <div className="min-h-screen bg-white text-black flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">Proyecto no encontrado</h1>
          <Link
            href="/work"
            className="text-gray-600 hover:text-black transition-colors"
          >
            Volver a trabajos
          </Link>
        </div>
      </div>
    );
  }

  const section = getWorkSection(work.id);
  const sectionConfig = WORK_SECTIONS[section];
  const sectionWorks = getSectionWorks(section);
  const currentIndex = sectionWorks.findIndex(w => w.id === work.id);
  const nextWork = sectionWorks[(currentIndex + 1) % sectionWorks.length];
  const prevWork =
    sectionWorks[
      (currentIndex - 1 + sectionWorks.length) % sectionWorks.length
    ];
  const processSlides = (work.how?.slides ?? [])
    .map(slide => slide.trim())
    .filter(Boolean)
    .map(coverUrl);

  const videos = Array.from(new Set(Object.entries(work)
    .filter(([key]) => /^youtube\d*$/.test(key))
    .sort(([a], [b]) => Number(a.slice(7)) - Number(b.slice(7)))
    .map(([, value]) => getYoutubeId(value))
    .filter(Boolean)));

  return (
    <div className="portfolio detail-workTitles">
      <SiteHeader />
      <main id="main">
        {/* Back Button */}
        <div className="container py-8">
          <Link
            href={sectionConfig.path}
            className="inline-flex items-center gap-2 text-gray-600 hover:text-black transition-colors"
          >
            Volver a {sectionConfig.label}
          </Link>
        </div>

        {/* Work Hero */}
        <section className="container pb-20">
          <div className="space-y-12">
            {/* Title and Meta */}
            <div className="max-w-3xl">
              <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight titlework">
                {work.title}
              </h1>
              <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight subtitlework">
                {work.subtitle}<span className="finaltitlework">{work.finaltitle}</span>
              </h1>
              <div className="flex items-center gap-6 text-gray-600">
                <span>{work.year}</span>
                <span className="w-1 h-1 bg-gray-400 rounded-full" />
                <span>{work.category}</span>
              </div>
              {processSlides.length > 0 && (
                <Dialog key={work.slug}>
                  <DialogTrigger className="mt-5 inline-flex min-h-11 items-center rounded-full bg-[#123a91] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0e2e75]">
                    ¿Cómo lo pensamos?
                  </DialogTrigger>
                  <DialogContent
                    className="max-h-[calc(100dvh-2rem)] min-w-0 overflow-y-auto bg-white p-4 text-neutral-900 sm:max-w-5xl sm:p-6"
                    showCloseButton={false}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 space-y-2">
                        <DialogTitle>¿Cómo lo pensamos?</DialogTitle>
                        <DialogDescription>{work.fulltitle}</DialogDescription>
                      </div>
                      <DialogClose className="min-h-11 rounded-full border px-4 text-sm">
                        Cerrar
                      </DialogClose>
                    </div>
                    <ProjectGallery images={processSlides} title={work.fulltitle} inDialog />
                  </DialogContent>
                </Dialog>
              )}
            </div>

            <ProjectGallery
              key={work.slug}
              title={work.title}
              images={Object.entries(work)
                .filter(
                  ([key, value]) =>
                    /^board\d*$/.test(key) &&
                    typeof value === "string" &&
                    value.trim().length > 0
                )
                .sort(
                  ([a], [b]) =>
                    Number(a.slice(5) || 1) - Number(b.slice(5) || 1)
                )
                .map(([, value]) => coverUrl(value as string))}
            />

            {videos.map((id, index) => (
              <div key={id} className="w-full rounded-lg overflow-hidden bg-black">
                <div
                  className="relative w-full"
                  style={{ paddingTop: "56.25%" }}
                >
                  <iframe
                    className="absolute top-0 left-0 w-full h-full"
                    src={`https://www.youtube.com/embed/${id}`}
                    loading="lazy"
                    title={`${work.fulltitle} — Video ${index + 1}`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                </div>
              </div>
            ))}

            {/* Description */}
            <div className="max-w-full">
              <h2 className="text-2xl font-bold mb-4">Acerca del proyecto</h2>
              <p className="text-lg text-gray-700 leading-relaxed mb-8">
                {work.description}
              </p>
              {"subDescription" in work && typeof work.subDescription === "string" && (
                <p className="text-gray-600">{work.subDescription}</p>
              )}
            </div>
          </div>
        </section>

        {/* Navigation Between Works */}
        <section className="container py-20 border-t-2 border-black">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            {/* Previous Work */}
            <Link href={prevWork.link}>
              <div className="group cursor-pointer">
                <p className="text-sm text-gray-600 mb-4">Proyecto Anterior</p>
                <div className="space-y-4">
                  <div className="relative overflow-hidden rounded-lg aspect-[3/2] bg-gray-100">
                    <img
                      src={coverUrl(prevWork.image)}
                      loading="lazy"
                      decoding="async"
                      alt={prevWork.fulltitle}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <h3 className="text-xl font-bold group-hover:opacity-70 transition-opacity">
                    {prevWork.fulltitle}
                  </h3>
                </div>
              </div>
            </Link>

            {/* Next Work */}
            <Link href={nextWork.link}>
              <div className="group cursor-pointer">
                <p className="text-sm text-gray-600 mb-4">Siguiente Proyecto</p>
                <div className="space-y-4">
                  <div className="relative overflow-hidden rounded-lg aspect-[3/2] bg-gray-100">
                    <img
                      src={coverUrl(nextWork.image)}
                      loading="lazy"
                      decoding="async"
                      alt={nextWork.fulltitle}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <h3 className="text-xl font-bold group-hover:opacity-70 transition-opacity">
                    {nextWork.fulltitle}
                  </h3>
                </div>
              </div>
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
