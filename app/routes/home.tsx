import { Link, useLoaderData } from "react-router";
import { useEffect, useState } from "react";
import type { Route } from "./+types/home";
import { getMovies, getImageUrl, imgErrorHandler } from "~/services/api";
import type { Movie } from "~/types";

export async function loader({}: Route.LoaderArgs) {
  const data = await getMovies(null, 1);
  const trending = data.results
    .filter((movie) => movie.backdrop_path || movie.poster_path)
    .slice(0, 8);
  return { trending };
}

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Lumeo - Watch Movies & TV Shows Online" },
    { name: "description", content: "Discover and stream movies and TV shows free. Browse popular titles, search for favorites, and watch instantly with multiple streaming servers." },
    { property: "og:title", content: "Lumeo - Watch Movies & TV Shows Online" },
    { property: "og:description", content: "Discover and stream movies and TV shows free. Browse popular titles, search for favorites, and watch instantly." },
    { property: "og:type", content: "website" },
    { name: "keywords", content: "movies, tv shows, streaming, free movies, watch online, cinema" },
  ];
}

function Sprockets({ holes = 30 }: { holes?: number }) {
  return (
    <div aria-hidden="true" className="flex justify-between px-1 py-1.5">
      {Array.from({ length: holes }).map((_, i) => (
        <span key={i} className="h-1.5 w-2 rounded-[1px] bg-white/10" />
      ))}
    </div>
  );
}

function Frame({
  movie,
  index,
  selected,
  onSelect,
}: {
  movie: Movie;
  index: number;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      aria-label={`Preview ${movie.title}`}
      className="group w-[68vw] max-w-[280px] shrink-0 snap-start text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/70 sm:w-auto sm:max-w-none"
    >
      <span
        className={`relative block aspect-video overflow-hidden rounded-[3px] border bg-zinc-900 transition-colors duration-200 ${
          selected ? "border-white/60" : "border-white/10 group-hover:border-white/25"
        }`}
      >
        <img
          src={getImageUrl(movie.backdrop_path ?? movie.poster_path, "w780")}
          alt=""
          loading="lazy"
          className={`h-full w-full object-cover transition-[transform,opacity,filter] duration-300 motion-reduce:transition-none group-hover:scale-[1.04] motion-reduce:group-hover:scale-100 ${
            selected ? "opacity-100 saturate-100" : "opacity-75 saturate-50 group-hover:opacity-95 group-hover:saturate-100"
          }`}
          onError={imgErrorHandler}
        />
        <span
          className={`absolute left-1.5 top-1.5 rounded-[2px] px-1.5 py-0.5 text-[10px] leading-none tabular-nums transition-colors duration-200 ${
            selected ? "bg-white text-zinc-900" : "bg-zinc-950/70 text-zinc-300"
          }`}
        >
          {String(index + 1).padStart(2, "0")}
        </span>
      </span>
      <span
        className={`mt-2 block truncate text-xs transition-colors duration-200 ${
          selected ? "font-medium text-white" : "text-zinc-400 group-hover:text-zinc-200"
        }`}
      >
        {movie.title}
      </span>
    </button>
  );
}

export default function Home() {
  const { trending } = useLoaderData<typeof loader>();
  const [selectedId, setSelectedId] = useState(trending[0]?.id ?? 0);
  const [paused, setPaused] = useState(false);
  const selected = trending.find((movie) => movie.id === selectedId) ?? trending[0];
  const selectedIndex = Math.max(0, trending.findIndex((movie) => movie.id === selected?.id));

  useEffect(() => {
    if (paused || trending.length < 2) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = window.setTimeout(() => {
      setSelectedId((current) => {
        const index = trending.findIndex((movie) => movie.id === current);
        return trending[(index + 1) % trending.length].id;
      });
    }, 7000);

    return () => window.clearTimeout(timer);
  }, [selectedId, paused, trending]);

  if (!selected) {
    return (
      <div className="mx-auto flex min-h-[50vh] w-full max-w-7xl flex-col items-center justify-center px-6 text-center">
        <h1 className="text-2xl font-semibold text-zinc-100">Nothing is playing right now</h1>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-zinc-400">
          The catalog could not be loaded. Try again in a moment, or browse the full library.
        </p>
        <div className="mt-6 flex gap-2">
          <Link
            to="/movies"
            className="inline-flex min-h-11 items-center rounded-lg bg-white px-4 text-sm font-semibold text-zinc-900 transition-colors hover:bg-zinc-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/70"
          >
            All movies
          </Link>
          <Link
            to="/tv"
            className="inline-flex min-h-11 items-center rounded-lg border border-white/15 px-4 text-sm font-medium text-zinc-200 transition-colors hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/70"
          >
            TV shows
          </Link>
        </div>
      </div>
    );
  }

  const year = selected.release_date ? selected.release_date.slice(0, 4) : "";
  const rating = selected.vote_average ? selected.vote_average.toFixed(1) : "";
  const meta = [year, rating].filter(Boolean).join(" · ");
  const strips = [trending.slice(0, 4), trending.slice(4, 8)].filter((strip) => strip.length > 0);

  return (
    <div className="pb-8">
      <section
        aria-labelledby="feature-title"
        className="relative w-full overflow-hidden bg-zinc-900"
        onPointerEnter={() => setPaused(true)}
        onPointerLeave={() => setPaused(false)}
      >
        <div className="relative h-[52vh] min-h-[360px] sm:h-[62vh] sm:max-h-[640px]">
          <img
            key={selected.id}
            src={getImageUrl(selected.backdrop_path ?? selected.poster_path, "w1280")}
            alt=""
            className="absolute inset-0 h-full w-full object-cover object-center animate-fade-in motion-reduce:animate-none"
            onError={imgErrorHandler}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/95 via-zinc-950/25 to-transparent" />

          <div className="absolute inset-0 flex flex-col justify-between">
            <div className="mx-auto w-full max-w-7xl px-4 pt-4 sm:px-6 sm:pt-6">
              <span className="inline-block rounded-[2px] bg-zinc-950/60 px-2 py-1 text-[10px] uppercase tracking-[0.14em] text-zinc-300 tabular-nums">
                Frame {String(selectedIndex + 1).padStart(2, "0")} / {String(trending.length).padStart(2, "0")}
              </span>
            </div>

            <div className="mx-auto w-full max-w-7xl px-4 pb-6 sm:px-6 sm:pb-8">
              <h1
                id="feature-title"
                className="max-w-[20ch] text-balance text-3xl font-semibold leading-[1.05] text-white sm:text-5xl"
              >
                {selected.title}
              </h1>
              {meta && <p className="mt-2 text-sm text-zinc-300">{meta}</p>}

              <div className="mt-4 flex flex-wrap items-center gap-2 sm:mt-5">
                <Link
                  to={`/movies/${selected.id}/watch`}
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-white px-5 text-sm font-semibold text-zinc-900 transition-[background-color,transform] duration-150 hover:bg-zinc-200 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/70"
                  data-cuelume-press
                >
                  <svg aria-hidden="true" className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
                  </svg>
                  Watch now
                </Link>
                <Link
                  to={`/together?contentId=${selected.id}&contentType=movie`}
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/20 bg-zinc-950/40 px-4 text-sm font-medium text-zinc-100 transition-colors duration-150 hover:border-white/35 hover:bg-zinc-950/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/70"
                >
                  <svg aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  Watch together
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="trending-heading" className="mx-auto mt-6 w-full max-w-7xl px-4 sm:px-6">
        <h2 id="trending-heading" className="text-lg font-semibold text-zinc-100">
          Trending now
        </h2>
        <p className="mt-1 text-sm text-zinc-400">
          Pick a frame to preview it, then press play. No account needed.
        </p>

        <div className="mt-4 space-y-2">
          {strips.map((strip, stripIndex) => (
            <div key={stripIndex} className="overflow-hidden rounded-[4px] border border-white/5 bg-zinc-950">
              <Sprockets />
              <div className="flex snap-x gap-2 overflow-x-auto px-2 pb-2 sm:grid sm:grid-cols-4 sm:overflow-visible">
                {strip.map((movie) => {
                  const index = trending.findIndex((item) => item.id === movie.id);
                  return (
                    <Frame
                      key={movie.id}
                      movie={movie}
                      index={index}
                      selected={movie.id === selected.id}
                      onSelect={() => setSelectedId(movie.id)}
                    />
                  );
                })}
              </div>
              <Sprockets />
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/5 pt-6">
          <p className="max-w-sm text-sm leading-relaxed text-zinc-400">
            Looking for something else? The full catalog is one click away.
          </p>
          <div className="flex gap-2">
            <Link
              to="/movies"
              className="inline-flex min-h-11 items-center rounded-lg bg-white px-4 text-sm font-semibold text-zinc-900 transition-colors duration-150 hover:bg-zinc-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/70"
              data-cuelume-press
            >
              All movies
            </Link>
            <Link
              to="/tv"
              className="inline-flex min-h-11 items-center rounded-lg border border-white/15 px-4 text-sm font-medium text-zinc-200 transition-colors duration-150 hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/70"
            >
              TV shows
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
