import { HydrateClient, trpc } from "@/trpc/server";
import { HomeView } from "@/modules/home/ui/views/home-view";
import { DEFAULT_LIMIT } from "@/constants";

// We have to do this dynamic forcefully becuase nextjs will think that it is static page
// Thatswhy we have to forcefully do it to utilize the dynamix functionality
export const dynamic = "force-dynamic";

interface PageProps {
  searchParams:Promise<{
    categoryId?:string;
  }>;
}

// My approach will be that wherever I will prfetch I will hydrate there.
export default async function Page({searchParams}:PageProps){

  const {categoryId} = await searchParams;
  void trpc.catgories.getMany.prefetch();    
  void trpc.videos.getMany.prefetchInfinite({categoryId, limit:DEFAULT_LIMIT})
  
  return(
    <HydrateClient>
     <HomeView categoryId={categoryId}/>
    </HydrateClient>
  )
}