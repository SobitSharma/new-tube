import { categoriesRouter } from '@/modules/categories/server/procedure';
import {createTRPCRouter } from '../init';
import { studioRouter } from '@/modules/studio/server/procedure';
import { videosRouter } from '@/modules/videos/server/procedures';
import { videoViewsProcedure } from '@/modules/video-views/server/procedure';
import { videoReactionsProcedure } from '@/modules/video-reactions/procedure';
import { subscriptionsRouter } from '@/modules/subscriptions/ui/components/server/procedure';
import { commentsRouter } from '@/modules/comments/server/procedure';
import { commentReactionsRouter } from '@/modules/comment-reactions/server/procedure';
import { suggestionsRouter } from '@/modules/suggestions/server/procedure';
import { searchRouter } from '@/modules/search/server/procedure';
import { playlistsRouter } from '@/modules/playlists/server/procedure';
import { usersRouter } from '@/modules/users/server/procedure';

export const appRouter = createTRPCRouter({
  catgories:categoriesRouter,
  studio:studioRouter,
  playlists:playlistsRouter,
  videos:videosRouter,
  videoViews:videoViewsProcedure,
  videoReactions:videoReactionsProcedure,
  subscriptions:subscriptionsRouter,
  comments:commentsRouter,
  commentReactions:commentReactionsRouter,
  suggestions:suggestionsRouter,
  search:searchRouter,
  users:usersRouter,
});
// export type definition of API
export type AppRouter = typeof appRouter;

