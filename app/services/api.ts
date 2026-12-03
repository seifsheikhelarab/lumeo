import type { Movie, TVShow, MovieSearchResult, TVSearchResult, SeasonDetails } from "~/types";

const TMDB_BASE_URL = "https://api.themoviedb.org/3";
const TMDB_TOKEN = import.meta.env.VITE_TMDB_TOKEN;

const headers = {
  accept: "application/json",
  Authorization: `Bearer ${TMDB_TOKEN}`,
};

class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = "ApiError";
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    if (response.status === 401) {
      throw new ApiError(401, "Invalid API token. Please check your TMDB token.");
    }
    if (response.status === 404) {
      throw new ApiError(404, "Resource not found.");
    }
    throw new ApiError(response.status, `API request failed with status ${response.status}`);
  }
  return response.json();
}

// Only surface titles and episodes that have already been released.
function isReleased(date?: string | null): boolean {
  if (!date) return true;
  return date <= new Date().toISOString().slice(0, 10);
}

export async function getMovies(query: string | null, page: number = 1): Promise<MovieSearchResult> {
  const url = query
    ? `${TMDB_BASE_URL}/search/movie?query=${encodeURIComponent(query)}&page=${page}`
    : `${TMDB_BASE_URL}/discover/movie?include_adult=false&include_video=false&language=en-US&page=${page}&sort_by=popularity.desc`;

  const res = await fetch(url, { headers });
  const data = await handleResponse<MovieSearchResult>(res);
  return { ...data, results: data.results.filter((movie) => isReleased(movie.release_date)) };
}

export async function getMovie(id: string): Promise<Movie> {
  const res = await fetch(`${TMDB_BASE_URL}/movie/${id}?language=en-US`, { headers });
  return handleResponse(res);
}

export async function getTVShows(query: string | null, page: number = 1): Promise<TVSearchResult> {
  const url = query
    ? `${TMDB_BASE_URL}/search/tv?query=${encodeURIComponent(query)}&page=${page}`
    : `${TMDB_BASE_URL}/discover/tv?page=${page}&sort_by=popularity.desc`;

  const res = await fetch(url, { headers });
  const data = await handleResponse<TVSearchResult>(res);
  return { ...data, results: data.results.filter((show) => isReleased(show.first_air_date)) };
}

export async function getTVShow(id: string): Promise<TVShow> {
  const res = await fetch(`${TMDB_BASE_URL}/tv/${id}?language=en-US`, { headers });
  const show = await handleResponse<TVShow>(res);
  return { ...show, seasons: show.seasons.filter((season) => isReleased(season.air_date)) };
}

export async function getTVSeason(tvId: string, seasonNumber: number): Promise<SeasonDetails> {
  const res = await fetch(`${TMDB_BASE_URL}/tv/${tvId}/season/${seasonNumber}?language=en-US`, { headers });
  const season = await handleResponse<SeasonDetails>(res);
  return { ...season, episodes: season.episodes.filter((episode) => isReleased(episode.air_date)) };
}

const NO_POSTER = "/img/no-poster.svg";

export function getImageUrl(path: string | null, size: string = "original"): string {
  if (!path) return NO_POSTER;
  return `https://image.tmdb.org/t/p/${size}${path}`;
}

export function imgErrorHandler(e: React.SyntheticEvent<HTMLImageElement>) {
  e.currentTarget.src = NO_POSTER;
}

interface ServerConfig {
  id: string;
  name: string;
  baseUrl: string;
  moviePath: (id: string) => string;
  tvPath: (id: string, season: string, episode: string) => string;
}

// VidFast-style player options shared by the vidqueen/vidgold/vidmario family
const VIDFAST_PARAMS =
  "autoplay=true&chromecast=true&servericon=true&setting=true&pip=true&font=Roboto&fontcolor=ffffff&fontsize=20&opacity=0.5&primarycolor=ffffff&secondarycolor=0a0b0d&iconcolor=ffffff&skipintro=true&upnext=true&autonext=true";

const SERVER_CONFIGS: ServerConfig[] = [
  {
    id: "vidfast",
    name: "VidFast",
    baseUrl: "https://vidfast.vc",
    moviePath: (id) => `/movie/${id}?autoPlay=1&theme=FFFFFF`,
    tvPath: (id, season, episode) => `/tv/${id}/${season}/${episode}`,
  },
  {
    id: "moviesapi",
    name: "MoviesAPI",
    baseUrl: "https://moviesapi.to",
    moviePath: (id) => `/movie/${id}`,
    tvPath: (id, season, episode) => `/tv/${id}-${season}-${episode}`,
  },
  {
    id: "111movies",
    name: "111Movies",
    baseUrl: "https://111movies.net",
    moviePath: (id) => `/movie/${id}?autoplay=1`,
    tvPath: (id, season, episode) => `/tv/${id}/${season}/${episode}?autoplay=1`,
  },
  {
    id: "vidqueen",
    name: "VidQueen",
    baseUrl: "https://player.vidqueen.st",
    moviePath: (id) => `/embed/movie/${id}?${VIDFAST_PARAMS}`,
    tvPath: (id, season, episode) =>
      `/embed/tv/${id}/${season}/${episode}?autoplay=true&skipintro=true&autonext=true`,
  },
  {
    id: "vidgold",
    name: "VidGold",
    baseUrl: "https://player.vidgold.net",
    moviePath: (id) => `/embed/movie/${id}?${VIDFAST_PARAMS}`,
    tvPath: (id, season, episode) =>
      `/embed/tv/${id}/${season}/${episode}?autoplay=true&skipintro=true&autonext=true`,
  },
  {
    id: "vidrift",
    name: "VidRift",
    baseUrl: "https://embed.vidrift.net",
    moviePath: (id) => `/embed/movie/${id}?brandColor=ffffff&hide=next,episodes`,
    tvPath: (id, season, episode) =>
      `/embed/tv/${id}/${season}/${episode}?brandColor=ffffff&hide=next,episodes`,
  },
  {
    id: "vidcine",
    name: "VidCine",
    baseUrl: "https://player.vidcine.net",
    moviePath: (id) => `/embed/movie/${id}?autoplay=true&color=ffffff`,
    tvPath: (id, season, episode) => `/embed/tv/${id}/${season}/${episode}?autoplay=true&color=ffffff`,
  },
  {
    id: "vidmario",
    name: "VidMario",
    baseUrl: "https://player.vidmario.net",
    moviePath: (id) => `/embed/movie/${id}?${VIDFAST_PARAMS}`,
    tvPath: (id, season, episode) =>
      `/embed/tv/${id}/${season}/${episode}?autoplay=true&skipintro=true&autonext=true`,
  },
  {
    id: "vidbolt",
    name: "VidBolt",
    baseUrl: "https://vidbolt.pro",
    moviePath: (id) => `/movie/${id}?autoPlay=true&theme=ffffff`,
    tvPath: (id, season, episode) => `/tv/${id}/${season}/${episode}?autoPlay=true&theme=ffffff`,
  },
  {
    id: "vidora",
    name: "VidOra",
    baseUrl: "https://vidora.ac",
    moviePath: (id) => `/movie/${id}?autoplay=true`,
    tvPath: (id, season, episode) => `/tv/${id}/${season}/${episode}?autoplay=true`,
  },
  {
    id: "vidup",
    name: "VidUp",
    baseUrl: "https://vidup.to",
    moviePath: (id) => `/movie/${id}?autoPlay=true`,
    tvPath: (id, season, episode) => `/tv/${id}/${season}/${episode}?autoPlay=true`,
  },
  {
    id: "vsembed",
    name: "VSEmbed",
    baseUrl: "https://vsembed.ru",
    moviePath: (id) => `/embed/movie/${id}`,
    tvPath: (id, season, episode) => `/embed/tv/${id}/${season}/${episode}`,
  },
  {
    id: "cinezo",
    name: "Cinezo",
    baseUrl: "https://player.cinezo.live",
    moviePath: (id) => `/embed/movie/${id}`,
    tvPath: (id, season, episode) => `/embed/tv/${id}?s=${season}&e=${episode}`,
  },
  {
    id: "vidcore",
    name: "VidCore",
    baseUrl: "https://vidcore.net",
    moviePath: (id) => `/movie/${id}`,
    tvPath: (id, season, episode) => `/tv/${id}/${season}/${episode}`,
  },
  {
    id: "vidking",
    name: "VidKing",
    baseUrl: "https://www.vidking.net",
    moviePath: (id) => `/embed/movie/${id}`,
    tvPath: (id, season, episode) => `/embed/tv/${id}/${season}/${episode}`,
  },
  {
    id: "vidlink",
    name: "VidLink",
    baseUrl: "https://vidlink.pro",
    moviePath: (id) => `/movie/${id}?autoplay=true`,
    tvPath: (id, season, episode) => `/tv/${id}/${season}/${episode}?autoplay=true`,
  },
  {
    id: "videasy",
    name: "Videasy",
    baseUrl: "https://player.videasy.net",
    moviePath: (id) => `/movie/${id}?color=8B5CF6&provider=Poseidon`,
    tvPath: (id, season, episode) =>
      `/tv/${id}/${season}/${episode}?nextEpisode=true&autoplayNextEpisode=true&episodeSelector=true&color=8B5CF6&provider=Poseidon`,
  },
  {
    id: "vidsrc",
    name: "VidSrc",
    baseUrl: "https://vidsrc.cc",
    moviePath: (id) => `/v3/embed/movie/${id}`,
    tvPath: (id, season, episode) => `/v3/embed/tv/${id}/${season}/${episode}`,
  },
  {
    id: "2embed",
    name: "2Embed",
    baseUrl: "https://www.2embed.cc",
    moviePath: (id) => `/embed/${id}`,
    tvPath: (id, season, episode) => `/embed/${id}?s=${season}&e=${episode}`,
  },
];

export const STREAMING_SERVERS = SERVER_CONFIGS.map(({ id, name, baseUrl }) => ({ id, name, baseUrl }));

export type PlayerCommand =
  | { type: "play"; time?: number }
  | { type: "pause"; time?: number }
  | { type: "seek"; time: number }
  | { type: "getStatus" };

export interface PlayerEvent {
  event: string;
  currentTime: number;
}

interface PlayerSyncProtocol {
  /** Key the player expects on command messages: {command} (VidFast), {action} (MoviesAPI family), {type} (VidBolt). */
  commandKey?: "command" | "action" | "type";
  /** Players that publish events but document no way to drive them from the parent page. */
  readOnly?: boolean;
  /** Commands that do not fit the generic shape at all. */
  buildCommand?: (command: PlayerCommand) => Record<string, unknown> | null;
}

const DEFAULT_SYNC_PROTOCOL: PlayerSyncProtocol = {};

// Only servers whose postMessage API differs from VidFast need an entry here.
const SERVER_SYNC_PROTOCOLS: Record<string, PlayerSyncProtocol> = {
  // Documented {action:'play'|'pause'|'seek'|'getStatus'} commands, reply via playerstatus
  moviesapi: { commandKey: "action" },
  // Documented {type:'play'|'pause'|'seek', time} commands
  vidbolt: { commandKey: "type" },
  // No plain play: resume carries the position, and it doubles as seek
  vidrift: {
    commandKey: "type",
    buildCommand: (command) => {
      switch (command.type) {
        case "play":
        case "seek":
          if (command.time === undefined) return null;
          return { type: "vidrift:resume", currentTime: command.time };
        case "pause":
          return { type: "vidrift:pause" };
        default:
          return null;
      }
    },
  },
  // Events are documented, commands are not
  vidking: { readOnly: true },
  vidlink: { readOnly: true },
  videasy: { readOnly: true },
};

/**
 * Builds the postMessage payload a player accepts, or null when the player only
 * publishes events and cannot be driven from a watch party room.
 */
export function buildPlayerCommand(server: string, command: PlayerCommand): Record<string, unknown> | null {
  const protocol = SERVER_SYNC_PROTOCOLS[server] ?? DEFAULT_SYNC_PROTOCOL;
  if (protocol.readOnly) return null;
  if (protocol.buildCommand) return protocol.buildCommand(command);

  const message: Record<string, unknown> = { [protocol.commandKey ?? "command"]: command.type };
  if ("time" in command && command.time !== undefined) {
    message.time = command.time;
  }
  return message;
}

const PLAYER_EVENT_ALIASES: Record<string, string> = {
  play: "play",
  playing: "play",
  resume: "play",
  pause: "pause",
  paused: "pause",
  seek: "seeked",
  seeking: "seeked",
  seeked: "seeked",
  timeupdate: "timeupdate",
  progress: "timeupdate",
  ended: "ended",
  playerstatus: "playerstatus",
  player_status: "playerstatus",
  ready: "ready",
  loaded: "ready",
  loadedmetadata: "ready",
};

function asRecord(value: unknown): Record<string, unknown> | null {
  if (typeof value === "string") {
    if (!value.includes("{")) return null;
    try {
      return asRecord(JSON.parse(value));
    } catch {
      return null;
    }
  }
  if (value && typeof value === "object") {
    return value as Record<string, unknown>;
  }
  return null;
}

function toSeconds(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

/**
 * Normalises the events these players publish to the parent window:
 * {type:'PLAYER_EVENT', data:{event, currentTime}} (VidFast, VidKing),
 * {source:'moviesapi-player', event, currentTime} (MoviesAPI),
 * {type:'vidrift:progress', currentTime} (VidRift),
 * {type:'videasy:play'} (Videasy), and the JSON strings some players send.
 */
export function parsePlayerEvent(data: unknown): PlayerEvent | null {
  const payload = asRecord(data);
  if (!payload) return null;

  const inner = asRecord(payload.data) ?? payload;
  const rawName = inner.event ?? inner.type ?? payload.event ?? payload.type;
  if (typeof rawName !== "string") return null;

  const name = PLAYER_EVENT_ALIASES[rawName.replace(/^[a-z]+:/i, "").toLowerCase()];
  if (!name) return null;

  return {
    event: name,
    currentTime: toSeconds(inner.currentTime ?? inner.time ?? payload.currentTime ?? payload.time),
  };
}

export function getMovieEmbedUrl(id: string, server: string = "vidfast"): string {
  const config = SERVER_CONFIGS.find((s) => s.id === server) ?? SERVER_CONFIGS[0];
  return `${config.baseUrl}${config.moviePath(id)}`;
}

export function getTVEmbedUrl(id: string, season: string, episode: string, server: string = "vidfast"): string {
  const config = SERVER_CONFIGS.find((s) => s.id === server) ?? SERVER_CONFIGS[0];
  return `${config.baseUrl}${config.tvPath(id, season, episode)}`;
}
