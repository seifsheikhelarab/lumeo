import { Link, useLoaderData } from "react-router";
import { useState } from "react";
import type { Route } from "./+types/tv.$id.season.$season.episode.$episode";
import { getTVEmbedUrl, getTVShow, getTVSeason, STREAMING_SERVERS } from "~/services/api";
import type { TVShow, Episode } from "~/types";
import { ServerDropdown } from "~/components/UI/ServerDropdown";
import { EpisodeDropdown } from "~/components/UI/EpisodeDropdown";

export async function loader({ params }: Route.LoaderArgs) {
  const { id, season, episode } = params;
  let show: TVShow | null = null;

  try {
    show = await getTVShow(id!);
  } catch (e) {
    console.error("Failed to load show:", e);
  }

  if (!show) {
    return {
      id,
      season,
      episode,
      showName: "Episode",
      episodeName: "",
      totalEpisodes: 1,
      hasPrev: false,
      hasNext: false,
      seasons: [],
      episodes: [],
    };
  }

  const currentSeasonNum = Number(season);
  const currentEpisodeNum = Number(episode);

  const currentSeason = show.seasons.find(s => s.season_number === currentSeasonNum);
  const totalEpisodes = currentSeason?.episode_count || 1;

  const isFirstEpisode = currentSeasonNum === 1 && currentEpisodeNum === 1;
  const isLastEpisode = isLastInShow(show, currentSeasonNum, currentEpisodeNum, totalEpisodes);

  const seasons = show.seasons
    .filter(s => s.season_number > 0 && s.episode_count > 0)
    .map(s => ({ season_number: s.season_number, name: s.name, episode_count: s.episode_count }));

  let episodes: Episode[] = [];
  if (currentSeason && currentSeason.episode_count > 0) {
    try {
      const details = await getTVSeason(id!, currentSeasonNum);
      episodes = details.episodes.filter(ep => ep.episode_number > 0);
    } catch (e) {
      console.error("Failed to load season episodes:", e);
    }
  }

  return {
    id,
    season,
    episode,
    showName: show.name || "Episode",
    episodeName: episodes.find(ep => ep.episode_number === currentEpisodeNum)?.name || "",
    totalEpisodes,
    hasPrev: !isFirstEpisode,
    hasNext: !isLastEpisode,
    seasons,
    episodes,
  };
}

function isLastInShow(show: TVShow, currentSeason: number, currentEpisode: number, totalEpisodes: number): boolean {
  if (currentEpisode < totalEpisodes) return false;

  const nextSeasons = show.seasons.filter(s => s.season_number > currentSeason && s.episode_count > 0);
  return nextSeasons.length === 0;
}

export function meta() {
  return [
    { title: "Watch Episode - Lumeo" },
    { name: "description", content: "Watch TV episodes streaming online free" },
  ];
}

function EpisodeNavLink({
  to,
  enabled,
  direction,
}: {
  to: string;
  enabled: boolean;
  direction: "prev" | "next";
}) {
  const isPrev = direction === "prev";
  const label = isPrev ? "Previous episode" : "Next episode";
  const base =
    "inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg px-3 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/70";
  const content = (
    <>
      {isPrev && (
        <svg aria-hidden="true" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
      )}
      <span className="hidden sm:inline">{isPrev ? "Prev" : "Next"}</span>
      {!isPrev && (
        <svg aria-hidden="true" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
      )}
    </>
  );

  if (!enabled) {
    return (
      <span
        aria-disabled="true"
        aria-label={label}
        className={`${base} cursor-not-allowed bg-zinc-900/60 text-zinc-600`}
      >
        {content}
      </span>
    );
  }

  return (
    <Link
      to={to}
      aria-label={label}
      className={`${base} bg-zinc-800 text-zinc-100 hover:bg-zinc-700`}
      data-cuelume-hover="tick"
    >
      {content}
    </Link>
  );
}

export default function TVWatch() {
  const { id, season, episode, showName, episodeName, totalEpisodes, hasPrev, hasNext, seasons, episodes } =
    useLoaderData<typeof loader>();
  const [server, setServer] = useState("vidfast");
  const embedUrl = getTVEmbedUrl(id!, season!, episode!, server);

  const currentSeason = Number(season);
  const currentEpisode = Number(episode);
  const prevEpisode = currentEpisode > 1
    ? { season: currentSeason, episode: currentEpisode - 1 }
    : null;
  const nextEpisode = currentEpisode < totalEpisodes
    ? { season: currentSeason, episode: currentEpisode + 1 }
    : { season: currentSeason + 1, episode: 1 };

  const canGoPrev = Boolean(prevEpisode) && hasPrev;

  return (
    <div className="px-4 py-4 sm:px-6 sm:py-6">
      <div className="mx-auto w-full max-w-[min(80rem,calc((100dvh-11rem)*16/9))]">
        <div className="rounded-xl shadow-[0_28px_70px_-30px_rgba(0,0,0,0.95)]">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-t-xl border border-b-0 border-white/10 bg-zinc-900/70 px-2 py-2 sm:px-4 sm:py-3">
            <div className="flex min-w-0 basis-full items-center gap-1 sm:basis-auto sm:mr-auto">
              <Link
                to={`/tv/${id}`}
                aria-label={`Back to ${showName}`}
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
                  {showName}
                </h1>
                <p className="mt-0.5 truncate text-xs text-zinc-400">
                  S{season} E{episode}
                  {episodeName ? ` · ${episodeName}` : ""}
                </p>
              </div>
            </div>

            <div className="order-2 flex w-full items-center justify-between gap-1 sm:order-3 sm:w-auto sm:justify-start">
              <EpisodeNavLink
                direction="prev"
                enabled={canGoPrev}
                to={prevEpisode ? `/tv/${id}/season/${prevEpisode.season}/episode/${prevEpisode.episode}` : "#"}
              />
              {seasons.length > 0 ? (
                <EpisodeDropdown
                  showId={id!}
                  seasons={seasons}
                  currentSeason={currentSeason}
                  currentEpisode={currentEpisode}
                  initialEpisodes={episodes}
                />
              ) : (
                <span className="inline-flex min-h-11 items-center rounded-lg border border-zinc-800 px-3 text-sm text-zinc-400">
                  {episode}/{totalEpisodes}
                </span>
              )}
              <EpisodeNavLink
                direction="next"
                enabled={hasNext}
                to={hasNext ? `/tv/${id}/season/${nextEpisode.season}/episode/${nextEpisode.episode}` : "#"}
              />
            </div>

            <div className="order-3 flex w-full flex-wrap items-center justify-between gap-2 sm:order-2 sm:w-auto sm:justify-start">
              <span className="hidden text-xs text-zinc-400 sm:inline">Source</span>
              <ServerDropdown
                servers={STREAMING_SERVERS}
                selected={server}
                onSelect={setServer}
              />
              <Link
                to={`/together?contentId=${id}&contentType=episode&season=${season}&episode=${episode}`}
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
              title="TV episode player"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
