import { ResponsiveModal } from "@/components/resposive-modal";
import { UploadDropzone } from "@/lib/uploadthing";
import { trpc } from "@/trpc/client";

interface BannerUploaderModalProps{
    userId:string;
    open:boolean;
    onOpenChange : (open:boolean) => void;
}

export const BannerlUploaderModal = ({
    userId,
    open,
    onOpenChange
}:BannerUploaderModalProps) => {
    const utils = trpc.useUtils();

    const onUploadComplete = () => {
        utils.users.getOne.invalidate({id:userId});
        onOpenChange(false);
    }

    return (
        <ResponsiveModal
        title="Upload a banner"
        open={open}
        onOpenChange={onOpenChange}
        >
            <UploadDropzone
            endpoint="bannerUploader"
            onClientUploadComplete={onUploadComplete}
            />
        </ResponsiveModal>
    )
}