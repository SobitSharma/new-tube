import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger

} from "@/components/ui/dropdown-menu"
import { APP_URL } from "@/constants";
import { PlaylistAddModal } from "@/modules/playlists/components/playlist-grid-card/playlist-add-modal";
import { ListPlusIcon, MoreVerticalIcon, ShareIcon, Trash2Icon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface VideoMenuProps {
    videoId: string;
    variant?: "ghost" | "secondary";
    onRemove?: () => void;
}


// Impelemt whats left 
export const VideoMenu = ({
    videoId,
    variant="ghost",
    onRemove
}: VideoMenuProps) => {

    const [isopenPlaylistAddModal, setIsOpenPlaylistAddModal] = useState(false);

    const onShare = () => {
        const fullUrl = `${APP_URL}/videos/${videoId}`;
        navigator.clipboard.writeText(fullUrl);
        toast.success("The link is successfully copied")
    }

    return (
        <>
        <PlaylistAddModal
        open={isopenPlaylistAddModal}
        onOpenChange={setIsOpenPlaylistAddModal}
        videoId={videoId}
        />
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant={variant} size="icon" className="rounded-full">
                    <MoreVerticalIcon />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
                <DropdownMenuItem onClick={onShare}>
                    <ShareIcon className="mr-2 size-4" />
                    share
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() =>setIsOpenPlaylistAddModal(true)}>
                    <ListPlusIcon className="mr-2 size-4" />
                    Add to Playlists
                </DropdownMenuItem>
                {onRemove &&
                    <DropdownMenuItem onClick={onRemove}>
                        <Trash2Icon className="mr-2 size-4" />
                        Remove
                    </DropdownMenuItem>
                }

            </DropdownMenuContent>
        </DropdownMenu>
        </>
    )
}