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

export async function getMovies(query: string | null, page: number = 1): Promise<MovieSearchResult> {
  const url = query
    ? `${TMDB_BASE_URL}/search/movie?query=${encodeURIComponent(query)}&page=${page}`
    : `${TMDB_BASE_URL}/discover/movie?include_adult=false&include_video=false&language=en-US&page=${page}&sort_by=popularity.desc`;

  const res = await fetch(url, { headers });
  return handleResponse(res);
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
  return handleResponse(res);
}

export async function getTVShow(id: string): Promise<TVShow> {
  const res = await fetch(`${TMDB_BASE_URL}/tv/${id}?language=en-US`, { headers });
  return handleResponse(res);
}

export async function getTVSeason(tvId: string, seasonNumber: number): Promise<SeasonDetails> {
  const res = await fetch(`${TMDB_BASE_URL}/tv/${tvId}/season/${seasonNumber}?language=en-US`, { headers });
  return handleResponse(res);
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

export function getMovieEmbedUrl(id: string, server: string = "vidfast"): string {
  const config = SERVER_CONFIGS.find((s) => s.id === server) ?? SERVER_CONFIGS[0];
  return `${config.baseUrl}${config.moviePath(id)}`;
}

export function getTVEmbedUrl(id: string, season: string, episode: string, server: string = "vidfast"): string {
  const config = SERVER_CONFIGS.find((s) => s.id === server) ?? SERVER_CONFIGS[0];
  return `${config.baseUrl}${config.tvPath(id, season, episode)}`;
}
