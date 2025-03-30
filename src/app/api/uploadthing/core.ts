import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UploadThingError, UTApi } from "uploadthing/server";
import { z } from "zod";
import {auth} from "@clerk/nextjs/server"
import { db } from "@/db";
import { users, videos } from "@/db/schema";
import { eq, and } from "drizzle-orm";

const f = createUploadthing();

export const ourFileRouter = {
  bannerUploader: f({
    image: {
      /**
       * For full list of options and defaults, see the File Route API reference
       * @see https://docs.uploadthing.com/file-routes#route-config
       */
      maxFileSize: "4MB",
      maxFileCount: 1,
    },
  })   
    .middleware(async () => {
      const {userId:clerkUserId} = await auth();

      if (!clerkUserId) throw new UploadThingError("Unauthorized");

      const [existingUser] = await db.select().from(users)
      .where(eq(users.clerkId, clerkUserId));

      if(!existingUser) throw new UploadThingError("Unauthorized");

    

      if(existingUser.banner_key){
        const utapi = new UTApi();

        await utapi.deleteFiles(existingUser.banner_key);
  
        await db.
        update(users)
        .set({banner_key:null, bannerUrl:null})
        .where(and(
          eq(users.id, existingUser.id)
        ))
      }

      return { userId: existingUser.id};
    })
    .onUploadComplete(async ({ metadata, file }) => {
      await db.update(users)
      .set({
        bannerUrl:file.url,
        banner_key:file.key,
      }).where(
        eq(users.id, metadata.userId)
      )

      return { uploadedBy: metadata.userId};
    }),

  thumbnailUploader: f({
    image: {
      /**
       * For full list of options and defaults, see the File Route API reference
       * @see https://docs.uploadthing.com/file-routes#route-config
       */
      maxFileSize: "4MB",
      maxFileCount: 1,
    },
  })

    .input(z.object({
      videoId:z.string().uuid(),
    }))
    
    .middleware(async ({ input }) => {
      const {userId:clerkUserId} = await auth();

      if (!clerkUserId) throw new UploadThingError("Unauthorized");

      const [user] = await db.select().from(users)
      .where(eq(users.clerkId, clerkUserId));

      if(!user) throw new UploadThingError("Unauthorized");

      const [existingVideo]  = await db
      .select({
        thumbnailKey:videos.thumbnailKey,
      })
      .from(videos)
      .where(and(
        eq(videos.id , input.videoId),
        eq(videos.userId, user.id)
      ))

      if(!existingVideo){
        throw new UploadThingError("Not found")
      }

      if(existingVideo.thumbnailKey){
        const utapi = new UTApi();

        await utapi.deleteFiles(existingVideo.thumbnailKey);
  
        await db.
        update(videos)
        .set({thumbnailKey:null, thumbnailUrl:null})
        .where(and(
          eq(videos.id, input.videoId),
          eq(videos.userId, user.id)
        ))
      }

      return { user, ...input};
    })
    .onUploadComplete(async ({ metadata, file }) => {
      await db.update(videos)
      .set({
        thumbnailUrl:file.url,
        thumbnailKey:file.key,
      }).where(and(
        eq(videos.id, metadata.videoId),
        eq(videos.userId, metadata.user.id)
      ))

      return { uploadedBy: metadata.user.id};
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
