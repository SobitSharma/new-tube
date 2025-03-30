import { eq } from "drizzle-orm";
import {
    VideoAssetCreatedWebhookEvent,
    VideoAssetErroredWebhookEvent,
    VideoAssetReadyWebhookEvent,
    VideoAssetTrackReadyWebhookEvent,
    VideoAssetDeletedWebhookEvent
} from "@mux/mux-node/resources/webhooks"
import { headers } from "next/headers";
import { mux } from "@/lib/mux";
import { db } from "@/db";
import { videos } from "@/db/schema";
import { UTApi } from "uploadthing/server";

const SIGNING_SECRET = process.env.MUX_WEBHOOK_SECRET;
type WebhookEvent = 
| VideoAssetCreatedWebhookEvent
| VideoAssetReadyWebhookEvent
| VideoAssetErroredWebhookEvent
| VideoAssetTrackReadyWebhookEvent
|VideoAssetDeletedWebhookEvent;


export const POST = async(request:Request)=> {
    if(!SIGNING_SECRET){
        throw new Error("Mux_Webhook_Secret is not set")
    }

    const headersPayload = await headers();
    const muxSignature = headersPayload.get("mux-signature");

    if(!muxSignature){
        return new Response("No signature found", {status:401});
    }

    const payload = await request.json();
    const body = JSON.stringify(payload);

    mux.webhooks.verifySignature(
        body,
        {
            "mux-signature":muxSignature,
        },
        SIGNING_SECRET
    )

    switch (payload.type as WebhookEvent["type"]){
        case "video.asset.created":{
            const data = payload.data as VideoAssetCreatedWebhookEvent["data"]
            if(!data.upload_id){
                return new Response("No upload Id found", {status:400});
            }
            console.log("Creating Video", {UploadId: data.upload_id})
            await db.update(videos)
            .set({
                muxAssetId:data.id,
                muxStatus:data.status,
            })
            .where(eq(videos.muxUploadId, data.upload_id))
            break;
        }

        case "video.asset.ready": {
            const data = payload.data as VideoAssetReadyWebhookEvent["data"];
            const playbackId  = data.playback_ids?.[0].id;

            if(!playbackId){
                return new Response("Missing playback Id", {status:400});
            }
            if(!data.upload_id){
                return new Response("No upload Id found", {status:400});
            }

            // I was receving the webhooks from the mux again and again thatwhy I have to manually check that if there is already data donnot fill it in db
            const [check_webook_Occuring_Again] = await db.select().from(videos).where(eq(videos.muxUploadId, data.upload_id))
            console.log("This is the check_webhook", check_webook_Occuring_Again)
            if(check_webook_Occuring_Again?.thumbnailUrl){
                break;
            }
           
            const tempthumbnailUrl = `https://image.mux.com/${playbackId}/thumbnail.jpg`
            const temppreviewUrl = `https://image.mux.com/${playbackId}/animated.gif`;
            const duration = data.duration ? Math.round(data.duration * 1000) : 0;
            const utapi = new UTApi();
            const [uploadedThumbnail, uploadedPreview] = await utapi.uploadFilesFromUrl([
                tempthumbnailUrl, temppreviewUrl
            ])

            if(!uploadedThumbnail.data || !uploadedPreview.data){
                return new Response("Failed to upload or preview", {status:500});
            }

            const { key:thumbnailKey, url:thumbnailUrl } = uploadedThumbnail.data;
            const {key:previewKey, url:previewUrl} = uploadedPreview.data;

            await db
            .update(videos)
            .set({
                muxStatus:data.status,
                muxPlaybackId:playbackId,
                muxAssetId:data.id,
                thumbnailUrl,
                thumbnailKey,
                previewKey,
                previewUrl,
                duration
            })
            .where(eq(videos.muxUploadId, data.upload_id));
        break;

        }

        case "video.asset.errored": {
            const data = payload.data as VideoAssetErroredWebhookEvent["data"];

            if(!data.upload_id){
                return new Response("Missing Upload Id", {status:400})
            }

            await db.update(videos)
            .set({
                muxStatus:data.status,
            })
            .where(eq(videos.muxUploadId, data.upload_id))
            break;
        }
        case "video.asset.deleted":{
            const data = payload.data as VideoAssetDeletedWebhookEvent["data"];

            if(!data.upload_id){
                return new Response("Missing Upload Id", {status:400})
            }

            console.log("Deleted Video", {UploadId: data.upload_id})
            await db.delete(videos)
            .where(eq(videos.muxUploadId, data.upload_id));
            break;
        }
        case "video.asset.track.ready":{
            const data = payload.data as VideoAssetTrackReadyWebhookEvent["data"] & {
                asset_id:string;
            }

            console.log("Track Ready")
            const assetId = data.asset_id;
            const trackId = data.id;
            const status = data.status;

            if(!assetId){
                return new Response("Missing asset Id", {status:400})
            }

            await db.update(videos)
            .set({
                muxTrackId:trackId,
                muxTrackStatus:status,
            }).where(eq(videos.muxAssetId, assetId));
            break;
        }


    }

    return new Response("Webhook received", {status:200})
}



