import { trpc } from "@/trpc/client";
import { useClerk } from "@clerk/nextjs";
import { toast } from "sonner";

interface UseSubscriptionProps{
    userId:string;
    isSubscribed:boolean;
    fromVideoId?:string;
}

export const UseSubscription = ({
    userId,
    isSubscribed,
    fromVideoId
}:UseSubscriptionProps) => {
    console.log("This is isSubsribed", isSubscribed)
    const clerk = useClerk();
    const utils = trpc.useUtils();

    const subscribe = trpc.subscriptions.create.useMutation({
        onSuccess:()=>{
            toast.success("subscribed");
            utils.subscriptions.getMany.invalidate();
            utils.videos.getManySubscribed.invalidate();
            utils.users.getOne.invalidate({id:userId});
            if(fromVideoId){
                utils.videos.getOne.invalidate({id:fromVideoId});
            }
        },
        onError:(error)=>{
            toast.error("Something went wrong");
            if(error.data?.code === "UNAUTHORIZED"){
                clerk.openSignIn();
            }
        }
    });
    const unsubscribe = trpc.subscriptions.remove.useMutation({
        onSuccess:()=>{
            toast.success("Unsubscribed");
            utils.subscriptions.getMany.invalidate();
            utils.videos.getManySubscribed.invalidate();
            utils.users.getOne.invalidate({id:userId});
            if(fromVideoId){
                utils.videos.getOne.invalidate({id:fromVideoId});
            }
        },

        onError:(error)=>{
            toast.error("Something went wrong");
            if(error.data?.code === "UNAUTHORIZED"){
                clerk.openSignIn();
            }
        }
    } );

    const isPending = subscribe.isPending || unsubscribe.isPending;

    const onClick = () => {
        if(isSubscribed){
            unsubscribe.mutate({userId});
        }else{
            subscribe.mutate({userId});
        }
    }

    return {
        isPending,
        onClick
    }
}