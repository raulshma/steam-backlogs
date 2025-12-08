import { MoviePlayer } from "@/components/MoviePlayer";

interface MoviePageProps {
  params: Promise<{ appid: string; movieId: string }>;
  searchParams: Promise<{
    src?: string;
    name?: string;
    thumbnail?: string;
  }>;
}

export default async function MoviePage({ params, searchParams }: MoviePageProps) {
  const { appid, movieId } = await params;
  const { src, name, thumbnail } = await searchParams;

  return (
    <MoviePlayer
      appid={appid}
      movieId={movieId}
      src={src || ""}
      name={name || "Movie"}
      thumbnail={thumbnail || ""}
    />
  );
}
