import { inferRouterOutputs } from "@trpc/server";

import { AppRouter } from "@/trpc/routers/_app";

export type UserGetOneOuput =
inferRouterOutputs<AppRouter>["users"]["getOne"];

