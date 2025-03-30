import Link from "next/link";
import { PlaylistGetManyOutput } from "../../types";
import { THUMBNAIL_FALLBACK } from "@/modules/videos/constants";
import { PlaylistThumbnail, PlaylistThumbnaiSkeleton } from "./playlist-thumbnail";
import { PlaylistInfo, PlaylistInfoSkeleton } from "./playlist-info";

interface PlaylistGridCardProps{
    data:PlaylistGetManyOutput["items"][number];
}


export const PlaylistGridcardSkeleton = () => {
    return(
        <div className="flex flex-col gap-2 w-full">
            <PlaylistThumbnaiSkeleton/>
            <PlaylistInfoSkeleton/>
        </div>
    )
}

export const PlaylistGridCard = ({
    data
}:PlaylistGridCardProps) => {
    return (
        <Link prefetch href={`/playlists/${data.id}`}>
            <div className="flex flex-col gap-2 w-full group">
                <PlaylistThumbnail
                imageUrl={data.thumbnailUrl || THUMBNAIL_FALLBACK}
                title={data.name}
                videoCount={data.videoCount}
                />
            </div>
            <PlaylistInfo data={data}/>
        </Link>
    )
}