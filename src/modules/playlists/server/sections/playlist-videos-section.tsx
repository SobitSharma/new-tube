"use client"
import { InfiniteScroll } from "@/components/infinite-scroll";
import { DEFAULT_LIMIT } from "@/constants";
import { VideoGridCard, VideoGridcardSkeleton } from "@/modules/videos/ui/components/video-grid-card";
import { VideoRowCard, VideoRowSkeleton } from "@/modules/videos/ui/components/video-row-card";
import { trpc } from "@/trpc/client";
import { Suspense } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { toast } from "sonner";

interface VideosSectionProps{
    playlistId:string;
}

export const PlaylistVideosSection = ({playlistId}:VideosSectionProps) => {
    return (
        <Suspense
            fallback={<PlaylistVideosSectionSkeleton />}>
            <ErrorBoundary fallback={<p>Error..</p>}>
                <PlaylistVideoSectionSuspense playlistId={playlistId}/>
            </ErrorBoundary>
        </Suspense>
    )
}

const PlaylistVideosSectionSkeleton = () => {
    return (
        <div>
            <div
                className="flex flex-col gap-4 gap-y-10 md:hidden">
                {
                    Array.from({ length: 18 }).map((_, index) => (
                        <VideoGridcardSkeleton key={index} />
                    ))
                }
            </div>
            <div
                className="hidden flex-col gap-4 gap-y-4 md:flex">
                {
                    Array.from({ length: 18 }).map((_, index) => (
                        <VideoRowSkeleton key={index} />
                    ))
                }
            </div>
        </div>
    )
}


const PlaylistVideoSectionSuspense = ({playlistId}:VideosSectionProps) => {
    const utils = trpc.useUtils()
    const [videos, query] = trpc.playlists.getVideos.useSuspenseInfiniteQuery(
        { limit: DEFAULT_LIMIT, playlistId }, {
        getNextPageParam: (lastPage) => lastPage.nextCursor
    }
    )

    const removeVideo = trpc.playlists.removeVideo.useMutation({
            onSuccess:(data)=> {
                toast.success("Video removed from playlist");
                utils.playlists.getMany.invalidate();
                utils.playlists.getManyForVideo.invalidate({videoId:data.videoId})
                utils.playlists.getOne.invalidate({id:data.playlistId})
                utils.playlists.getVideos.invalidate({playlistId:data.playlistId})
            },
            onError:()=> {
                toast.error("Something went wrong");
            }
        })

    return (
        <div>
            <div
                className="flex flex-col gap-4 gap-y-10 md:hidden">
                {
                    videos.pages.flatMap((page) => page.items)
                        .map((video) => (
                            <VideoGridCard key={video.id} data={video} onRemove={()=>removeVideo.mutate({
                                playlistId, videoId:video.id
                            })}/>
                        ))
                }
            </div>
            <div
                className="hidden flex-col gap-4 md:flex">
                {
                    videos.pages.flatMap((page) => page.items)
                        .map((video) => (
                            <VideoRowCard key={video.id} data={video} size="compact" onRemove={()=>removeVideo.mutate({
                                playlistId, videoId:video.id
                            })}/>
                        ))
                }
            </div>
            <InfiniteScroll
                hasNextPage={query.hasNextPage}
                isFetchingNextPage={query.isFetchingNextPage}
                fetchNextPage={query.fetchNextPage}
            />
        </div>
    )
}