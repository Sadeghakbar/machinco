import Link from "next/link";
import type { Locale } from "@/i18n/config";
import { getPathForRouteKey } from "@/i18n/routes";
import { getHomepagePortfolioPhotos, hasVisibleProjects, projectImageSrcSet } from "@/content/projects";
import { getProjectsPageCopy, REFERENCE_VIDEO } from "@/content/projectsPage";
import { ReferenceVideo } from "@/components/projects/ReferenceVideo";

type HomeProjectsTeaserProps = {
  locale: Locale;
};

/** Homepage section introducing the project portfolio. Renders nothing until the portfolio is visible. */
export function HomeProjectsTeaser({ locale }: HomeProjectsTeaserProps) {
  if (!hasVisibleProjects()) {
    return null;
  }

  const pageCopy = getProjectsPageCopy(locale);
  const copy = pageCopy.home;
  const featured = pageCopy.featured;
  const photos = getHomepagePortfolioPhotos();
  const projectsHref = getPathForRouteKey(locale, "projects.index");

  return (
    <section id="projects-teaser" className="home-projects" aria-labelledby="home-projects-title">
      <div className="container">
        <div className="home-projects-head">
          <div>
            <span className="projects-eyebrow">{copy.eyebrow}</span>
            <h2 id="home-projects-title">{copy.title}</h2>
          </div>
          <p>{copy.description}</p>
        </div>
        <div className="home-projects-feature">
          <ReferenceVideo
            src={REFERENCE_VIDEO.src}
            poster={REFERENCE_VIDEO.poster}
            label={featured.videoLabel}
            playLabel={featured.play}
            pauseLabel={featured.pause}
            className="home-projects-video"
          />
          <div className="home-projects-feature-text">
            <span className="projects-eyebrow">{featured.eyebrow}</span>
            <h3>{featured.title}</h3>
            <p>{featured.description}</p>
          </div>
        </div>
        {photos.length > 0 ? (
          <div className="home-projects-mosaic">
            {photos.map((photo, index) => (
              <Link
                key={photo.base}
                href={projectsHref}
                className={`home-project-tile${index === 0 ? " is-large" : ""}`}
                aria-label={`${copy.cta}: ${photo.alt[locale]}`}
              >
                <img
                  src={`${photo.base}-sm.jpg`}
                  srcSet={projectImageSrcSet(photo)}
                  sizes={index === 0 ? "(max-width: 767px) 100vw, 50vw" : "(max-width: 767px) 50vw, 25vw"}
                  alt={photo.alt[locale]}
                  width={photo.width}
                  height={photo.height}
                  loading="lazy"
                  decoding="async"
                />
              </Link>
            ))}
          </div>
        ) : null}
        <div className="home-projects-cta">
          <Link className="btn show" href={projectsHref}>
            {copy.cta}
          </Link>
        </div>
      </div>
    </section>
  );
}
