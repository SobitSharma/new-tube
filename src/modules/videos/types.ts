import { inferRouterOutputs } from "@trpc/server";

import { AppRouter } from "@/trpc/routers/_app";

export type VideoGetOneOuput =
inferRouterOutputs<AppRouter>["videos"]["getOne"];



// TODO Change to vdieos getManby 
export type VideoGetManyOutput = 
inferRouterOutputs<AppRouter>["suggestions"]["getMany"];