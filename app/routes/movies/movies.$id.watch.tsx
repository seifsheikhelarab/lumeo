import { Link, useLoaderData } from "react-router";
import { useState } from "react";
import type { Route } from "./+types/movies.$id.watch";
import { getMovieEmbedUrl, getMovie, STREAMING_SERVERS } from "~/services/api";
import { ServerDropdown } from "~/components/UI/ServerDropdown";

export async function loader({ params }: Route.LoaderArgs) {
  try {
    const movie = await getMovie(params.id!);
    return {
      id: params.id,
      title: movie.title || "Movie",
      year: movie.release_date ? movie.release_date.slice(0, 4) : "",
      runtime: movie.runtime || 0,
    };
  } catch (e) {
    console.error("Failed to load movie:", e);
    return { id: params.id, title: "Movie", year: "", runtime: 0 };
  }
}

export function meta({ loaderData }: Route.MetaArgs) {
  return [
    { title: `Watch ${loaderData?.title || "Movie"} - Lumeo` },
    { name: "description", content: "Watch movies streaming online free" },
  ];
}

function formatRuntime(minutes: number): string {
  if (!minutes) return "";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (!h) return `${m}m`;
  return m ? `${h}h ${m}m` : `${h}h`;
}

export default function MovieWatch() {
  const { id, title, year, runtime } = useLoaderData<typeof loader>();
  const [server, setServer] = useState("vidfast");
  const embedUrl = getMovieEmbedUrl(id!, server);
  const meta = [year, formatRuntime(runtime)].filter(Boolean).join(" · ");

  return (
    <div className="px-4 py-4 sm:px-6 sm:py-6">
      <div className="mx-auto w-full max-w-[min(80rem,calc((100dvh-11rem)*16/9))]">
        <div className="rounded-xl shadow-[0_28px_70px_-30px_rgba(0,0,0,0.95)]">
          <div className="flex flex-col gap-3 rounded-t-xl border border-b-0 border-white/10 bg-zinc-900/70 px-2 py-2 sm:flex-row sm:items-center sm:justify-between sm:px-4 sm:py-3">
            <div className="flex min-w-0 items-center gap-1">
              <Link
                to={`/movies/${id}`}
                aria-label={`Back to ${title}`}
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-zinc-400 transition-colors duration-150 hover:bg-white/5 hover:text-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/70"
              >
                <svg
                  aria-hidden="true"
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                </svg>
              </Link>
              <div className="min-w-0">
                <h1 className="truncate text-base font-semibold text-zinc-100 sm:text-lg">
                  {title}
                </h1>
                {meta && <p className="mt-0.5 truncate text-xs text-zinc-400">{meta}</p>}
              </div>
            </div>

            <div className="flex w-full flex-wrap items-center justify-between gap-2 sm:w-auto sm:justify-start">
              <span className="hidden text-xs text-zinc-400 sm:inline">Source</span>
              <ServerDropdown
                servers={STREAMING_SERVERS}
                selected={server}
                onSelect={setServer}
              />
              <Link
                to={`/together?contentId=${id}&contentType=movie`}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-white px-4 text-sm font-semibold text-zinc-900 transition-[background-color,transform] duration-150 hover:bg-zinc-200 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/70"
                data-cuelume-press
              >
                <svg
                  aria-hidden="true"
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                  />
                </svg>
                Watch Together
              </Link>
            </div>
          </div>

          <div className="relative aspect-video w-full overflow-hidden rounded-b-xl border border-t-0 border-white/10 bg-black">
            <iframe
              src={embedUrl}
              className="absolute inset-0 h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              title="Movie player"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
