import type {Session} from '@supabase/supabase-js';
import {AppData,Cat,SocialSettings} from '../model';
import {supabase} from './supabase';

export type CommunityProfile={id:string;display_name:string;cat_name:string;breed:string;avatar_url:string|null;bio:string|null};
const client=()=>{if(!supabase)throw new Error('cloud_not_configured');return supabase;};
const userId=(session:Session)=>session.user.id;

export async function saveCloudBackup(session:Session,data:AppData){
 const db=client();const privateCopy={...data,cats:data.cats.map(cat=>({...cat,avatar:cat.avatar?.startsWith('https://')?cat.avatar:undefined}))};const {error}=await db.from('care_backups').upsert({user_id:userId(session),payload:privateCopy,updated_at:new Date().toISOString()},{onConflict:'user_id'});if(error)throw error;
}
export async function loadCloudBackup(session:Session){
 const {data,error}=await client().from('care_backups').select('payload,updated_at').eq('user_id',userId(session)).maybeSingle();if(error)throw error;return data as {payload:AppData;updated_at:string}|null;
}
async function publicAvatar(session:Session,cat:Cat){
 const uri=cat.avatar;if(!uri)return null;if(/^https:\/\//i.test(uri))return uri;
 const response=await fetch(uri);if(!response.ok)throw new Error('avatar_upload_failed');const bytes=await response.arrayBuffer();
 const path=`${userId(session)}/${cat.id}-avatar.jpg`;const db=client();const {data,error}=await db.storage.from('purrpal-public-cats').upload(path,bytes,{contentType:'image/jpeg',upsert:true});if(error)throw error;return db.storage.from('purrpal-public-cats').getPublicUrl(data.path).data.publicUrl;
}
export async function syncCommunityProfile(session:Session,cat:Cat,settings:SocialSettings){
 const db=client();if(!settings.publicProfile){await db.storage.from('purrpal-public-cats').remove([`${userId(session)}/${cat.id}-avatar.jpg`]);}
 if(!settings.publicProfile&&!settings.shareApproximateLocation){const {error}=await db.from('cat_profiles').delete().eq('id',userId(session));if(error)throw error;return;}
 const avatar_url=settings.publicProfile?await publicAvatar(session,cat):null;
 const row={id:userId(session),is_public:settings.publicProfile,share_approximate_location:settings.shareApproximateLocation,region_code:settings.shareApproximateLocation?(settings.regionCode||null):null,display_name:settings.displayName.trim()||'Cat parent',cat_name:cat.name,breed:cat.breed,avatar_url,bio:settings.bio.trim().slice(0,180)||null,updated_at:new Date().toISOString()};
 const {error}=await db.from('cat_profiles').upsert(row,{onConflict:'id'});if(error)throw error;
}
export async function listCommunity(){const {data,error}=await client().rpc('list_cat_community');if(error)throw error;return (data||[]) as CommunityProfile[];}
export async function listNearbyOwners(){const {data,error}=await client().rpc('find_nearby_cat_owners');if(error)throw error;return (data||[]) as CommunityProfile[];}
export async function sendReaction(session:Session,recipientId:string,reaction:'paw'|'heart'|'wave'){
 const {error}=await client().from('community_reactions').upsert({sender_id:userId(session),recipient_id:recipientId,reaction,updated_at:new Date().toISOString()},{onConflict:'sender_id,recipient_id'});if(error)throw error;
}
export async function sendCommunityNote(session:Session,recipientId:string,body:string){
 const {error}=await client().from('community_notes').insert({sender_id:userId(session),recipient_id:recipientId,body:body.trim().slice(0,200)});if(error)throw error;
}
export type ReceivedNote={id:string;sender_id:string;body:string;created_at:string};
export async function listReceivedNotes(session:Session){const {data,error}=await client().from('community_notes').select('id,sender_id,body,created_at').eq('recipient_id',userId(session)).order('created_at',{ascending:false}).limit(20);if(error)throw error;return (data||[]) as ReceivedNote[];}
export async function blockCommunityProfile(session:Session,blockedId:string){
 const {error}=await client().from('cat_blocks').upsert({owner_id:userId(session),blocked_id:blockedId},{onConflict:'owner_id,blocked_id'});if(error)throw error;
}
export async function unblockCommunityProfile(session:Session,blockedId:string){
 const {error}=await client().from('cat_blocks').delete().eq('owner_id',userId(session)).eq('blocked_id',blockedId);if(error)throw error;
}
