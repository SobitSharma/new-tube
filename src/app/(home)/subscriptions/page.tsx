import { DEFAULT_LIMIT } from "@/constants"
import { SubscriptionsView } from "@/modules/subscriptions/ui/view/subscriptions-view"
import { HydrateClient, trpc } from "@/trpc/server"

export default async function Page(){
    void trpc.subscriptions.getMany.prefetchInfinite({
        limit:DEFAULT_LIMIT
    })
    return(
        <HydrateClient>
            <SubscriptionsView/>
        </HydrateClient>
    )
}