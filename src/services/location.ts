import * as Location from 'expo-location';
import {Platform} from 'react-native';
import {Lang} from '../model';

export type Point={latitude:number;longitude:number};
export type Place={id:string;name:string;category:'vet'|'petStore'|'catFriendly';latitude:number;longitude:number;distanceKm:number;address:string};
export async function getAllowedCurrentLocation():Promise<Point>{
 const permission=await Location.requestForegroundPermissionsAsync();if(permission.status!=='granted')throw new Error('location_denied');
 const position=await Location.getCurrentPositionAsync({accuracy:Location.Accuracy.Balanced});return {latitude:position.coords.latitude,longitude:position.coords.longitude};
}
export function coarseRegionCode(point:Point){return `${Math.round(point.latitude/0.035)}:${Math.round(point.longitude/0.035)}`;}
function kmBetween(a:Point,b:Point){const rad=(n:number)=>n*Math.PI/180;const dLat=rad(b.latitude-a.latitude),dLon=rad(b.longitude-a.longitude);const h=Math.sin(dLat/2)**2+Math.cos(rad(a.latitude))*Math.cos(rad(b.latitude))*Math.sin(dLon/2)**2;return 6371*2*Math.atan2(Math.sqrt(h),Math.sqrt(1-h));}
const placeCache=new Map<string,{savedAt:number;rows:Place[]}>();
const OVERPASS=process.env.EXPO_PUBLIC_OVERPASS_API_URL||'https://overpass-api.de/api/interpreter';
const NOMINATIM=process.env.EXPO_PUBLIC_NOMINATIM_SEARCH_URL||'https://nominatim.openstreetmap.org/search';
let lastGeocodeAt=0;
async function queryPlaces(origin:Point,lang:Lang):Promise<Place[]>{
 const cacheKey=`${lang}:${origin.latitude.toFixed(3)}:${origin.longitude.toFixed(3)}`;const cached=placeCache.get(cacheKey);if(cached&&Date.now()-cached.savedAt<15*60_000)return cached.rows;
 const {latitude,longitude}=origin;const query=`[out:json][timeout:18];(node(around:10000,${latitude},${longitude})[amenity=veterinary];way(around:10000,${latitude},${longitude})[amenity=veterinary];relation(around:10000,${latitude},${longitude})[amenity=veterinary];node(around:10000,${latitude},${longitude})[shop=pet];way(around:10000,${latitude},${longitude})[shop=pet];relation(around:10000,${latitude},${longitude})[shop=pet];node(around:10000,${latitude},${longitude})[amenity=cafe]["cat_friendly"=yes];);out center tags 40;`;
 const response=await fetch(`${OVERPASS}?data=${encodeURIComponent(query)}`,{headers:{Accept:'application/json',...(Platform.OS==='web'?{}:{'User-Agent':'PurrPal/1.0 cat-place-finder'})}});if(!response.ok)throw new Error('places_unavailable');const json=await response.json();
 const rows=(json.elements||[]).map((e:any)=>{const p={latitude:e.lat??e.center?.lat,longitude:e.lon??e.center?.lon};if(typeof p.latitude!=='number'||typeof p.longitude!=='number')return null;const isVet=e.tags?.amenity==='veterinary',isStore=e.tags?.shop==='pet';const category:Place['category']=isVet?'vet':isStore?'petStore':'catFriendly';const tags=e.tags||{};const name=lang==='ar'?(tags['name:ar']||tags.name||tags['name:en']):(tags['name:en']||tags.name||tags['name:ar']);return {id:`${e.type}-${e.id}`,name:name||(isVet?'Veterinary clinic':isStore?'Pet store':'Cat-friendly place'),category,...p,distanceKm:kmBetween(origin,p),address:[tags['addr:street:ar']||tags['addr:street'],tags['addr:city:ar']||tags['addr:city']].filter(Boolean).join(', ')} as Place;}).filter(Boolean).sort((a:Place,b:Place)=>a.distanceKm-b.distanceKm) as Place[];
 placeCache.set(cacheKey,{savedAt:Date.now(),rows});return rows;
}
export async function findPlacesNearby(origin:Point,lang:Lang){return queryPlaces(origin,lang);}
export async function findPlacesByArea(area:string,lang:Lang){
 const key=`area:${lang}:${area.trim().toLocaleLowerCase()}`;const cached=placeCache.get(key);if(cached&&Date.now()-cached.savedAt<60*60_000)return cached.rows;
 const delay=Math.max(0,1000-(Date.now()-lastGeocodeAt));if(delay)await new Promise(resolve=>setTimeout(resolve,delay));lastGeocodeAt=Date.now();
 const url=`${NOMINATIM}?format=jsonv2&limit=1&accept-language=${lang},en&q=${encodeURIComponent(area)}`;const geo=await fetch(url,{headers:{Accept:'application/json',...(Platform.OS==='web'?{}:{'User-Agent':'PurrPal/1.0 cat-place-finder'})}});if(!geo.ok)throw new Error('places_unavailable');const results=await geo.json();if(!results.length)throw new Error('area_not_found');const point={latitude:Number(results[0].lat),longitude:Number(results[0].lon)};const rows=await queryPlaces(point,lang);placeCache.set(key,{savedAt:Date.now(),rows});return rows;
}
