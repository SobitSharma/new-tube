"use client"
import { ResponsiveModal } from "@/components/resposive-modal";
import { Button } from "@/components/ui/button";
import { trpc } from "@/trpc/client";
import { Loader2Icon, PlusIcon } from "lucide-react";
import { toast } from "sonner";
import { StudioUploader } from "./studio-uploader";
import { useRouter } from "next/navigation";

//basically mutation helps when we need to create , update and delte something not just fetching
export const StudioUploadModal = () => {
    const utils = trpc.useUtils();
    const router = useRouter();
    const create = trpc.videos.create.useMutation({
        onSuccess: () => {
            toast.success("video created")
            utils.studio.getMany.invalidate();
    },
        onError:(error) => {
            console.log("Error Occurred in Studio-upload -Modal", error.message)
            toast.error("Some thing went wrong");
        }
    });

        const onSuccess = () => {
            if(!create.data?.video.id) return;

            create.reset();
            router.push(`/studio/videos/${create.data.video.id}`);
        } 


    return (
        <>
        <ResponsiveModal 
        title="Upload a Video"
        open={!!create.data?.url}
        onOpenChange={()=>create.reset()}
        >
            {
                create.data?.url ? <StudioUploader endpoint={create.data?.url} onSuccess={onSuccess}/> : <Loader2Icon/>
            }
        </ResponsiveModal>
        <Button variant="secondary" onClick={()=> create.mutate()} disabled={create.isPending}>
            {create.isPending ? <Loader2Icon className="animate-spin"/>: <PlusIcon/>}
            Create
        </Button>
        </>
    )
}