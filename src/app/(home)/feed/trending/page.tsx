import { HydrateClient, trpc } from "@/trpc/server";
import { DEFAULT_LIMIT } from "@/constants";
import { TrendingView } from "@/modules/home/ui/views/trending-view";

// We have to do this dynamic forcefully becuase nextjs will think that it is static page
// Thatswhy we have to forcefully do it to utilize the dynamix functionality
export const dynamic = "force-dynamic";



// My approach will be that wherever I will prfetch I will hydrate there.
export default async function Page(){    
  void trpc.videos.getManyTrending.prefetchInfinite({limit:DEFAULT_LIMIT})
  
  return(
    <HydrateClient>
     <TrendingView/>
    </HydrateClient>
  )
}