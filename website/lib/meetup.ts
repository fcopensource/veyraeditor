import 'server-only';
import type {ResultSetHeader,RowDataPacket} from 'mysql2';
import {tokenUser,type TokenUser} from './ai';
import {query} from './db';
import {accountToken,BUNDLE_ID,PLUS_PRODUCTS,verifyTransaction} from './meetup-apple';

/*
 * Veyra Meetup: the dating app for iPhone. People sign in with their Veyra account, make a profile with photos, and
 * like or pass on each other in private. Only when two people like each other is there a match, and only matched
 * people can message each other. Anyone can unmatch, block or report at any time; reports go to the moderators.
 * 18+ only: the date of birth is checked when the profile is created and can't be changed afterwards.
 * Members can also share posts (a photo and a caption) that others can like. Veyra Meetup Plus, bought in the app
 * through the App Store, removes the daily limits on likes and messages.
 */

export class MeetupError extends Error{constructor(readonly status:number,message:string,readonly code?:string){super(message);}}
export const meetupError=(error:unknown)=>error instanceof MeetupError
  ?Response.json({error:error.message,code:error.code},{status:error.status,headers:{'Cache-Control':'no-store'}})
  :(console.error('Veyra Meetup:',error),Response.json({error:'Veyra Meetup is having trouble. Please try again.'},{status:502,headers:{'Cache-Control':'no-store'}}));
export const ok=(data:unknown,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});

export const GENDERS=['woman','man','nonbinary'] as const;
export const INTERESTED=['women','men','everyone'] as const;
export type Gender=(typeof GENDERS)[number];
export type Interested=(typeof INTERESTED)[number];
export const REPORT_REASONS=['fake','harassment','nudity','underage','scam','hate','other'] as const;
export const MAX_PHOTOS=6;
export const MAX_PHOTO_BYTES=8*1024*1024;
export const FREE_DAILY_LIKES=50;
export const FREE_DAILY_MESSAGES=30;
export const DAILY_POSTS=10;
export const MIN_AGE=18;

const SCHEMA=[
  `CREATE TABLE IF NOT EXISTS meetup_profiles (
    user_id BIGINT UNSIGNED NOT NULL PRIMARY KEY,
    name VARCHAR(40) NOT NULL,
    birthdate DATE NOT NULL,
    gender VARCHAR(12) NOT NULL,
    interested_in VARCHAR(12) NOT NULL,
    bio VARCHAR(500) NOT NULL DEFAULT '',
    job VARCHAR(60) NOT NULL DEFAULT '',
    prompt_q VARCHAR(80) NOT NULL DEFAULT '',
    prompt_a VARCHAR(200) NOT NULL DEFAULT '',
    interests VARCHAR(300) NOT NULL DEFAULT '',
    city VARCHAR(60) NOT NULL DEFAULT '',
    lat DECIMAL(6,3) NULL,
    lng DECIMAL(6,3) NULL,
    min_age TINYINT UNSIGNED NOT NULL DEFAULT 18,
    max_age TINYINT UNSIGNED NOT NULL DEFAULT 60,
    max_km SMALLINT UNSIGNED NOT NULL DEFAULT 50,
    paused TINYINT(1) NOT NULL DEFAULT 0,
    banned TINYINT(1) NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    active_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    KEY meetup_profiles_active (active_at),
    CONSTRAINT meetup_profiles_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS meetup_photos (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    position TINYINT UNSIGNED NOT NULL DEFAULT 0,
    data MEDIUMBLOB NOT NULL,
    removed TINYINT(1) NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    KEY meetup_photos_user (user_id,position),
    CONSTRAINT meetup_photos_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  ) ENGINE=InnoDB`,
  `CREATE TABLE IF NOT EXISTS meetup_swipes (
    from_id BIGINT UNSIGNED NOT NULL,
    to_id BIGINT UNSIGNED NOT NULL,
    liked TINYINT(1) NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (from_id,to_id),
    KEY meetup_swipes_to (to_id,liked),
    CONSTRAINT meetup_swipes_from FOREIGN KEY (from_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT meetup_swipes_to FOREIGN KEY (to_id) REFERENCES users(id) ON DELETE CASCADE
  ) ENGINE=InnoDB`,
  // One row per pair, with user_a < user_b. read_a / read_b: the last message id each side has seen.
  `CREATE TABLE IF NOT EXISTS meetup_matches (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_a BIGINT UNSIGNED NOT NULL,
    user_b BIGINT UNSIGNED NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    ended_at DATETIME NULL,
    read_a BIGINT UNSIGNED NOT NULL DEFAULT 0,
    read_b BIGINT UNSIGNED NOT NULL DEFAULT 0,
    UNIQUE KEY meetup_matches_pair (user_a,user_b),
    KEY meetup_matches_b (user_b),
    CONSTRAINT meetup_matches_a FOREIGN KEY (user_a) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT meetup_matches_b FOREIGN KEY (user_b) REFERENCES users(id) ON DELETE CASCADE
  ) ENGINE=InnoDB`,
  `CREATE TABLE IF NOT EXISTS meetup_messages (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    match_id BIGINT UNSIGNED NOT NULL,
    sender_id BIGINT UNSIGNED NOT NULL,
    body VARCHAR(2000) NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    KEY meetup_messages_match (match_id,id),
    CONSTRAINT meetup_messages_match FOREIGN KEY (match_id) REFERENCES meetup_matches(id) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS meetup_blocks (
    blocker_id BIGINT UNSIGNED NOT NULL,
    blocked_id BIGINT UNSIGNED NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (blocker_id,blocked_id),
    KEY meetup_blocks_blocked (blocked_id),
    CONSTRAINT meetup_blocks_blocker FOREIGN KEY (blocker_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT meetup_blocks_blocked FOREIGN KEY (blocked_id) REFERENCES users(id) ON DELETE CASCADE
  ) ENGINE=InnoDB`,
  // Kept when the reporter deletes their account (reporter_id becomes NULL), so moderators still see the report.
  `CREATE TABLE IF NOT EXISTS meetup_reports (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    reporter_id BIGINT UNSIGNED NULL,
    reported_id BIGINT UNSIGNED NOT NULL,
    reason VARCHAR(20) NOT NULL,
    details VARCHAR(1000) NOT NULL DEFAULT '',
    status VARCHAR(12) NOT NULL DEFAULT 'open',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    resolved_at DATETIME NULL,
    KEY meetup_reports_status (status,created_at),
    CONSTRAINT meetup_reports_reporter FOREIGN KEY (reporter_id) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT meetup_reports_reported FOREIGN KEY (reported_id) REFERENCES users(id) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS meetup_posts (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    caption VARCHAR(500) NOT NULL DEFAULT '',
    photo MEDIUMBLOB NOT NULL,
    removed TINYINT(1) NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    KEY meetup_posts_user (user_id,id),
    CONSTRAINT meetup_posts_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS meetup_post_likes (
    post_id BIGINT UNSIGNED NOT NULL,
    user_id BIGINT UNSIGNED NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (post_id,user_id),
    CONSTRAINT meetup_post_likes_post FOREIGN KEY (post_id) REFERENCES meetup_posts(id) ON DELETE CASCADE,
    CONSTRAINT meetup_post_likes_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  ) ENGINE=InnoDB`,
  // Following someone shows their posts in your Following feed. It doesn't let anyone message you.
  `CREATE TABLE IF NOT EXISTS meetup_follows (
    follower_id BIGINT UNSIGNED NOT NULL,
    followed_id BIGINT UNSIGNED NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (follower_id,followed_id),
    KEY meetup_follows_followed (followed_id),
    CONSTRAINT meetup_follows_follower FOREIGN KEY (follower_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT meetup_follows_followed FOREIGN KEY (followed_id) REFERENCES users(id) ON DELETE CASCADE
  ) ENGINE=InnoDB`,
  // One row per account: its latest verified App Store subscription. A purchase can unlock only one account.
  `CREATE TABLE IF NOT EXISTS meetup_subscriptions (
    user_id BIGINT UNSIGNED NOT NULL PRIMARY KEY,
    original_transaction_id VARCHAR(64) NOT NULL,
    product_id VARCHAR(100) NOT NULL,
    environment VARCHAR(20) NOT NULL,
    expires_at DATETIME NOT NULL,
    revoked TINYINT(1) NOT NULL DEFAULT 0,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY meetup_subscriptions_original (original_transaction_id),
    CONSTRAINT meetup_subscriptions_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  ) ENGINE=InnoDB`,
];
const g=globalThis as unknown as {veyraMeetupSchema?:Promise<void>};
/** Creates Veyra Meetup's tables once per server process (after the users table exists). */
function ensureSchema(){
  g.veyraMeetupSchema??=(async()=>{await query('SELECT 1 FROM users LIMIT 1');for(const statement of SCHEMA)await query(statement);
    // Reports can be about a post (added after the first release).
    const cols=await query<(RowDataPacket&{c:string})[]>("SELECT COLUMN_NAME AS c FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='meetup_reports'");
    if(!cols.some(r=>r.c==='post_id'))await query('ALTER TABLE meetup_reports ADD COLUMN post_id BIGINT UNSIGNED NULL');
    // A like can carry a short note, delivered as the first message if it becomes a match.
    const swipeCols=await query<(RowDataPacket&{c:string})[]>("SELECT COLUMN_NAME AS c FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='meetup_swipes'");
    if(!swipeCols.some(r=>r.c==='note'))await query("ALTER TABLE meetup_swipes ADD COLUMN note VARCHAR(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL");
  })()
    .catch(error=>{g.veyraMeetupSchema=undefined;throw error;});
  return g.veyraMeetupSchema;
}
async function q<T=RowDataPacket[]>(sql:string,params:unknown[]=[]){await ensureSchema();return query<T>(sql,params);}

/* ---------- Who is asking ---------- */
/** The signed-in Veyra account (Authorization: Bearer <app token>), or a 401. */
export async function signedIn(request:Request):Promise<TokenUser>{
  const user=await tokenUser(request);
  if(!user)throw new MeetupError(401,'Please sign in again.');
  return user;
}
type ProfileRow=RowDataPacket&{user_id:number;name:string;birthdate:Date|string;gender:Gender;interested_in:Interested;bio:string;job:string;prompt_q:string;prompt_a:string;
  interests:string;city:string;lat:string|null;lng:string|null;min_age:number;max_age:number;max_km:number;paused:number;banned:number;
  active_at:Date|string;created_at:Date|string};
async function profileRow(userId:number){return (await q<ProfileRow[]>('SELECT * FROM meetup_profiles WHERE user_id=?',[userId]))[0]??null;}
/** The signed-in person's profile; a 409 when they haven't made one yet, a 403 when they are banned. */
async function member(request:Request){
  const user=await signedIn(request);
  const profile=await profileRow(user.id);
  if(!profile)throw new MeetupError(409,'Create your profile first.');
  if(profile.banned)throw new MeetupError(403,'This account was suspended for breaking the Community Guidelines.');
  void q('UPDATE meetup_profiles SET active_at=UTC_TIMESTAMP() WHERE user_id=? AND active_at<UTC_TIMESTAMP()-INTERVAL 1 MINUTE',[user.id]).catch(()=>{});
  return {user,profile};
}

/* ---------- Profiles ---------- */
const clean=(value:unknown,max:number)=>String(value??'').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g,'').replace(/[ \t]+/g,' ').trim().slice(0,max);
export const ageOf=(birthdate:Date|string,now=new Date())=>{
  const b=typeof birthdate==='string'?new Date(birthdate+'T00:00:00Z'):birthdate;
  let age=now.getUTCFullYear()-b.getUTCFullYear();
  const m=now.getUTCMonth()-b.getUTCMonth();
  if(m<0||(m===0&&now.getUTCDate()<b.getUTCDate()))age--;
  return age;
};
const isoDate=(d:Date|string)=>typeof d==='string'?d.slice(0,10):d.toISOString().slice(0,10);
const DAY=24*60*60*1000;
const interestsOf=(s:string)=>s?s.split('|').filter(Boolean):[];
const coord=(v:unknown,limit:number)=>{const n=Number(v);return Number.isFinite(n)&&Math.abs(n)<=limit?Math.round(n*100)/100:null;};

async function photoIds(userId:number){
  return (await q<(RowDataPacket&{id:number})[]>('SELECT id FROM meetup_photos WHERE user_id=? AND removed=0 ORDER BY position,id',[userId])).map(r=>r.id);
}
/** What the app shows on a card. Never the email, exact location or date of birth: only age and rough distance. */
function publicProfile(p:ProfileRow,photos:number[],km:number|null){
  return {id:p.user_id,name:p.name,age:ageOf(p.birthdate),bio:p.bio,job:p.job,prompt:p.prompt_q?{question:p.prompt_q,answer:p.prompt_a}:null,
    interests:interestsOf(p.interests),city:p.city,distanceKm:km===null?null:Math.max(1,Math.round(km)),photos,
    activeToday:Date.now()-new Date(p.active_at).getTime()<DAY,newHere:Date.now()-new Date(p.created_at).getTime()<7*DAY};
}
function ownProfile(p:ProfileRow,photos:number[]){
  return {...publicProfile(p,photos,null),birthdate:isoDate(p.birthdate),gender:p.gender,interestedIn:p.interested_in,
    minAge:p.min_age,maxAge:p.max_age,maxKm:p.max_km,paused:!!p.paused,hasLocation:p.lat!==null};
}

export async function getProfile(request:Request){
  const user=await signedIn(request);
  const p=await profileRow(user.id);
  return {account:{name:user.name,email:user.email},profile:p?{...ownProfile(p,await photoIds(user.id)),...await followCounts(user.id)}:null,plus:await plusStatus(user.id)};
}

/** Creates or updates the signed-in person's profile. The date of birth is set once, and must be 18+. */
export async function saveProfile(request:Request){
  const user=await signedIn(request);
  const body=await request.json().catch(()=>null) as Record<string,unknown>|null;
  if(!body)throw new MeetupError(400,'Nothing to save.');
  const existing=await profileRow(user.id);
  if(existing?.banned)throw new MeetupError(403,'This account was suspended for breaking the Community Guidelines.');
  const name=clean(body.name??existing?.name,40);
  if(name.length<2)throw new MeetupError(400,'Please enter your first name.');
  const gender=(body.gender??existing?.gender) as Gender, interested=(body.interestedIn??existing?.interested_in) as Interested;
  if(!GENDERS.includes(gender))throw new MeetupError(400,'Choose how you identify.');
  if(!INTERESTED.includes(interested))throw new MeetupError(400,'Choose who you’d like to meet.');
  let birthdate=existing?isoDate(existing.birthdate):String(body.birthdate??'');
  if(!existing){
    if(!/^\d{4}-\d{2}-\d{2}$/.test(birthdate)||Number.isNaN(Date.parse(birthdate+'T00:00:00Z')))throw new MeetupError(400,'Enter your date of birth.');
    const age=ageOf(birthdate);
    if(age<MIN_AGE)throw new MeetupError(403,'Veyra Meetup is only for people aged 18 and over.');
    if(age>100)throw new MeetupError(400,'Check your date of birth.');
  }
  const interests=(Array.isArray(body.interests)?body.interests:interestsOf(existing?.interests||'')).map(i=>clean(i,24).replace(/\|/g,'')).filter(Boolean).slice(0,8).join('|');
  const prompt=body.prompt as {question?:unknown;answer?:unknown}|null|undefined;
  const promptQ=prompt===null?'':clean(prompt?.question??existing?.prompt_q,80), promptA=prompt===null?'':clean(prompt?.answer??existing?.prompt_a,200);
  const minAge=Math.max(MIN_AGE,Math.min(99,Number(body.minAge??existing?.min_age??MIN_AGE)|0));
  const maxAge=Math.max(minAge,Math.min(99,Number(body.maxAge??existing?.max_age??60)|0));
  const maxKm=Math.max(1,Math.min(500,Number(body.maxKm??existing?.max_km??50)|0));
  // Location is rounded to about a kilometre and only ever used to show a rough distance.
  const hide=body.clearLocation===true;
  const lat=hide?null:body.lat===undefined?existing?.lat??null:coord(body.lat,90), lng=hide?null:body.lng===undefined?existing?.lng??null:coord(body.lng,180);
  const values=[name,gender,interested,clean(body.bio??existing?.bio,500),clean(body.job??existing?.job,60),promptQ,promptA,interests,
    clean(body.city??existing?.city,60),lat,lng,minAge,maxAge,maxKm,(body.paused??!!existing?.paused)?1:0];
  if(existing)await q(`UPDATE meetup_profiles SET name=?,gender=?,interested_in=?,bio=?,job=?,prompt_q=?,prompt_a=?,interests=?,city=?,lat=?,lng=?,min_age=?,max_age=?,max_km=?,paused=? WHERE user_id=?`,[...values,user.id]);
  else await q(`INSERT INTO meetup_profiles (name,gender,interested_in,bio,job,prompt_q,prompt_a,interests,city,lat,lng,min_age,max_age,max_km,paused,user_id,birthdate) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,[...values,user.id,birthdate]);
  return getProfile(request);
}

/* ---------- Photos ---------- */
/** Adds a JPEG photo (the app sends it resized, about 1080 px). At most six. */
export async function addPhoto(request:Request){
  const {user}=await member(request);
  tooLarge(request);
  const data=Buffer.from(await request.arrayBuffer());
  checkJpeg(data);
  const ids=await photoIds(user.id);
  if(ids.length>=MAX_PHOTOS)throw new MeetupError(400,'You can have up to six photos.');
  await q('INSERT INTO meetup_photos (user_id,position,data) VALUES (?,?,?)',[user.id,ids.length,data]);
  return {photos:await photoIds(user.id)};
}
export async function removePhoto(request:Request,id:number){
  const {user}=await member(request);
  const ids=await photoIds(user.id);
  if(!ids.includes(id))throw new MeetupError(404,'That photo is already gone.');
  if(ids.length<=1)throw new MeetupError(400,'Keep at least one photo. Add another before removing this one.');
  await q('UPDATE meetup_photos SET removed=1 WHERE id=? AND user_id=?',[id,user.id]);
  return reorderPhotos(user.id,ids.filter(x=>x!==id));
}
export async function orderPhotos(request:Request){
  const {user}=await member(request);
  const body=await request.json().catch(()=>null) as {photos?:unknown}|null;
  const ids=await photoIds(user.id), wanted=Array.isArray(body?.photos)?body!.photos.map(Number):[];
  if(wanted.length!==ids.length||!wanted.every(id=>ids.includes(id)))throw new MeetupError(400,'Those photos have changed. Please try again.');
  return reorderPhotos(user.id,wanted);
}
async function reorderPhotos(userId:number,order:number[]){
  for(const [position,id] of order.entries())await q('UPDATE meetup_photos SET position=? WHERE id=? AND user_id=?',[position,id,userId]);
  return {photos:await photoIds(userId)};
}
/** A photo, for a signed-in member who may see its owner (not blocked either way, owner not banned). */
export async function photo(request:Request,id:number){
  // Members only: an account without a Meetup profile has no reason to see members' photos.
  const {user}=await member(request);
  const rows=await q<(RowDataPacket&{data:Buffer;user_id:number})[]>(`SELECT ph.data,ph.user_id FROM meetup_photos ph JOIN meetup_profiles p ON p.user_id=ph.user_id
    WHERE ph.id=? AND ph.removed=0 AND (p.banned=0 OR ph.user_id=?)
    AND NOT EXISTS (SELECT 1 FROM meetup_blocks b WHERE (b.blocker_id=? AND b.blocked_id=ph.user_id) OR (b.blocker_id=ph.user_id AND b.blocked_id=?))`,[id,user.id,user.id,user.id]);
  if(!rows[0])throw new MeetupError(404,'Photo not found.');
  return rows[0].data;
}

/* ---------- Discover ---------- */
const genderFor:Record<Interested,Gender[]>={women:['woman'],men:['man'],everyone:['woman','man','nonbinary']};
const wantsFor=(g:Gender):Interested[]=>g==='woman'?['women','everyone']:g==='man'?['men','everyone']:['everyone'];
/** Up to 20 people to like or pass: who they want to meet includes you and the other way round, in each other's age
 *  ranges, within your distance (when both shared a location), not yet swiped, not blocked, not paused or banned. */
export async function discover(request:Request){
  const {user,profile:me}=await member(request);
  const myAge=ageOf(me.birthdate);
  const genders=genderFor[me.interested_in], wants=wantsFor(me.gender);
  const hasLoc=me.lat!==null&&me.lng!==null;
  const distance=hasLoc?`(6371*ACOS(LEAST(1,COS(RADIANS(?))*COS(RADIANS(p.lat))*COS(RADIANS(p.lng)-RADIANS(?))+SIN(RADIANS(?))*SIN(RADIANS(p.lat)))))`:'NULL';
  const distParams=hasLoc?[me.lat,me.lng,me.lat]:[];
  const rows=await q<(ProfileRow&{km:number|null;liked_me:number})[]>(`
    SELECT p.*, IF(p.lat IS NULL,NULL,${distance}) AS km,
      EXISTS(SELECT 1 FROM meetup_swipes l WHERE l.from_id=p.user_id AND l.to_id=? AND l.liked=1) AS liked_me
    FROM meetup_profiles p
    WHERE p.user_id<>? AND p.paused=0 AND p.banned=0
      AND p.gender IN (${genders.map(()=>'?').join(',')}) AND p.interested_in IN (${wants.map(()=>'?').join(',')})
      AND TIMESTAMPDIFF(YEAR,p.birthdate,UTC_DATE()) BETWEEN ? AND ? AND ? BETWEEN p.min_age AND p.max_age
      AND EXISTS (SELECT 1 FROM meetup_photos ph WHERE ph.user_id=p.user_id AND ph.removed=0)
      AND NOT EXISTS (SELECT 1 FROM meetup_swipes s WHERE s.from_id=? AND s.to_id=p.user_id)
      AND NOT EXISTS (SELECT 1 FROM meetup_blocks b WHERE (b.blocker_id=? AND b.blocked_id=p.user_id) OR (b.blocker_id=p.user_id AND b.blocked_id=?))
      AND NOT EXISTS (SELECT 1 FROM meetup_matches m WHERE m.user_a=LEAST(?,p.user_id) AND m.user_b=GREATEST(?,p.user_id))
    HAVING km IS NULL OR km<=?
    ORDER BY liked_me DESC, p.active_at DESC
    LIMIT 20`,
    [...distParams,user.id,user.id,...genders,...wants,me.min_age,me.max_age,myAge,user.id,user.id,user.id,user.id,user.id,me.max_km]);
  const people=[];
  for(const row of rows)people.push(publicProfile(row,await photoIds(row.user_id),row.km===null?null:Number(row.km)));
  return {people};
}

/* ---------- Likes and matches ---------- */
async function visibleMember(userId:number,viewer:number){
  const rows=await q<ProfileRow[]>(`SELECT p.* FROM meetup_profiles p WHERE p.user_id=? AND p.banned=0
    AND NOT EXISTS (SELECT 1 FROM meetup_blocks b WHERE (b.blocker_id=? AND b.blocked_id=p.user_id) OR (b.blocker_id=p.user_id AND b.blocked_id=?))`,[userId,viewer,viewer]);
  return rows[0]??null;
}
/** Like or pass. A like (with an optional message) shows up in their message requests; a like back makes a match and opens the chat. A pass is never shown. */
export async function swipe(request:Request){
  const {user}=await member(request);
  const body=await request.json().catch(()=>null) as {userId?:unknown;like?:unknown;note?:unknown}|null;
  const other=Number(body?.userId), like=body?.like===true, note=like?clean(body?.note,200):'';
  if(!Number.isInteger(other)||other===user.id)throw new MeetupError(400,'Choose someone to like or pass.');
  const them=await visibleMember(other,user.id);
  if(!them)throw new MeetupError(404,'This person is no longer available.');
  if(like&&!(await plusStatus(user.id)).active){
    const [{n}]=await q<(RowDataPacket&{n:number})[]>('SELECT COUNT(*) AS n FROM meetup_swipes WHERE from_id=? AND liked=1 AND created_at>NOW()-INTERVAL 1 DAY',[user.id]);
    if(Number(n)>=FREE_DAILY_LIKES)throw new MeetupError(402,`You’ve used today’s ${FREE_DAILY_LIKES} likes. Get Veyra Meetup Plus for unlimited likes, or come back tomorrow.`,'plus_required');
  }
  await q('INSERT INTO meetup_swipes (from_id,to_id,liked,note) VALUES (?,?,?,?) ON DUPLICATE KEY UPDATE liked=VALUES(liked),note=VALUES(note),created_at=NOW()',[user.id,other,like?1:0,note||null]);
  if(!like)return {match:null};
  const back=await q<(RowDataPacket&{note:string|null})[]>('SELECT note FROM meetup_swipes WHERE from_id=? AND to_id=? AND liked=1',[other,user.id]);
  if(!back.length)return {match:null};
  const [a,b]=user.id<other?[user.id,other]:[other,user.id];
  const created=await q<ResultSetHeader>('INSERT IGNORE INTO meetup_matches (user_a,user_b) VALUES (?,?)',[a,b]);
  const match=(await q<(RowDataPacket&{id:number})[]>('SELECT id FROM meetup_matches WHERE user_a=? AND user_b=? AND ended_at IS NULL',[a,b]))[0];
  // The notes that came with the two likes open the conversation: theirs first (it was sent first), then yours.
  if(match&&created.affectedRows){
    if(back[0].note)await q('INSERT INTO meetup_messages (match_id,sender_id,body) VALUES (?,?,?)',[match.id,other,back[0].note]);
    if(note)await q('INSERT INTO meetup_messages (match_id,sender_id,body) VALUES (?,?,?)',[match.id,user.id,note]);
  }
  return {match:match?{id:match.id,person:publicProfile(them,await photoIds(other),null)}:null};
}

type MatchRow=RowDataPacket&{id:number;user_a:number;user_b:number;created_at:Date;read_a:number;read_b:number};
/** A live match the signed-in person is part of (not unmatched, nobody blocked), or a 404. */
async function ownMatch(userId:number,matchId:number){
  const rows=await q<MatchRow[]>(`SELECT m.* FROM meetup_matches m WHERE m.id=? AND m.ended_at IS NULL AND (m.user_a=? OR m.user_b=?)
    AND NOT EXISTS (SELECT 1 FROM meetup_blocks b WHERE (b.blocker_id=m.user_a AND b.blocked_id=m.user_b) OR (b.blocker_id=m.user_b AND b.blocked_id=m.user_a))`,[matchId,userId,userId]);
  if(!rows[0])throw new MeetupError(404,'This match has ended.');
  const m=rows[0];
  return {...m,other:m.user_a===userId?m.user_b:m.user_a,mine:m.user_a===userId?'read_a':'read_b' as 'read_a'|'read_b'};
}

/** Matches, newest conversation first, with the last message and how many are unread. */
export async function matches(request:Request){
  const {user}=await member(request);
  const rows=await q<(MatchRow&{other:number;last_id:number|null;last_body:string|null;last_sender:number|null;last_at:Date|null;unread:number})[]>(`
    SELECT m.*, IF(m.user_a=?,m.user_b,m.user_a) AS other,
      lm.id AS last_id, lm.body AS last_body, lm.sender_id AS last_sender, lm.created_at AS last_at,
      (SELECT COUNT(*) FROM meetup_messages x WHERE x.match_id=m.id AND x.sender_id<>? AND x.id>IF(m.user_a=?,m.read_a,m.read_b)) AS unread
    FROM meetup_matches m
    LEFT JOIN meetup_messages lm ON lm.id=(SELECT MAX(id) FROM meetup_messages WHERE match_id=m.id)
    WHERE (m.user_a=? OR m.user_b=?) AND m.ended_at IS NULL
      AND NOT EXISTS (SELECT 1 FROM meetup_blocks b WHERE (b.blocker_id=m.user_a AND b.blocked_id=m.user_b) OR (b.blocker_id=m.user_b AND b.blocked_id=m.user_a))
    ORDER BY COALESCE(lm.created_at,m.created_at) DESC
    LIMIT 200`,[user.id,user.id,user.id,user.id,user.id]);
  const list=[];
  for(const row of rows){
    const p=await visibleMember(row.other,user.id);
    if(!p)continue;
    list.push({id:row.id,matchedAt:row.created_at,unread:Number(row.unread),person:publicProfile(p,await photoIds(p.user_id),null),
      last:row.last_id?{id:row.last_id,text:row.last_body,mine:row.last_sender===user.id,at:row.last_at}:null});
  }
  return {matches:list};
}

/** Messages after `after` (oldest first, up to 100), and marks them read. */
export async function messages(request:Request,matchId:number){
  const {user}=await member(request);
  const m=await ownMatch(user.id,matchId);
  const after=Math.max(0,Number(new URL(request.url).searchParams.get('after'))|0);
  const rows=await q<(RowDataPacket&{id:number;sender_id:number;body:string;created_at:Date})[]>(
    `SELECT id,sender_id,body,created_at FROM meetup_messages WHERE match_id=? AND id>? ORDER BY id LIMIT 100`,[m.id,after]);
  const last=rows.at(-1)?.id;
  if(last)await q(`UPDATE meetup_matches SET ${m.mine}=GREATEST(${m.mine},?) WHERE id=?`,[last,m.id]);
  const otherRead=m.mine==='read_a'?m.read_b:m.read_a;
  return {messages:rows.map(r=>({id:r.id,text:r.body,mine:r.sender_id===user.id,at:r.created_at})),seenUpTo:otherRead};
}
const recent=new Map<number,number[]>();
export async function send(request:Request,matchId:number){
  const {user}=await member(request);
  const m=await ownMatch(user.id,matchId);
  const body=await request.json().catch(()=>null) as {text?:unknown}|null;
  const text=clean(body?.text,2000);
  if(!text)throw new MeetupError(400,'Write a message first.');
  if(!(await plusStatus(user.id)).active){
    const [{n}]=await q<(RowDataPacket&{n:number})[]>('SELECT COUNT(*) AS n FROM meetup_messages WHERE sender_id=? AND created_at>NOW()-INTERVAL 1 DAY',[user.id]);
    if(Number(n)>=FREE_DAILY_MESSAGES)throw new MeetupError(402,`You’ve sent today’s ${FREE_DAILY_MESSAGES} free messages. Get Veyra Meetup Plus to keep talking without limits.`,'plus_required');
  }
  const now=Date.now(), times=(recent.get(user.id)||[]).filter(t=>now-t<60_000);
  if(times.length>=30)throw new MeetupError(429,'You’re sending messages very fast. Take a breath and try again in a minute.');
  recent.set(user.id,[...times,now]);
  const result=await q<ResultSetHeader>('INSERT INTO meetup_messages (match_id,sender_id,body) VALUES (?,?,?)',[m.id,user.id,text]);
  await q(`UPDATE meetup_matches SET ${m.mine}=? WHERE id=?`,[result.insertId,m.id]);
  return {message:{id:result.insertId,text,mine:true,at:new Date()}};
}

/* ---------- Safety ---------- */
/** Ends the match. The other person isn't told; the chat disappears for both. */
export async function unmatch(request:Request,matchId:number){
  const {user}=await member(request);
  const m=await ownMatch(user.id,matchId);
  await q('UPDATE meetup_matches SET ended_at=UTC_TIMESTAMP() WHERE id=?',[m.id]);
  return {ok:true};
}
async function blockUser(userId:number,other:number){
  await q('INSERT IGNORE INTO meetup_blocks (blocker_id,blocked_id) VALUES (?,?)',[userId,other]);
  await q('UPDATE meetup_matches SET ended_at=UTC_TIMESTAMP() WHERE user_a=LEAST(?,?) AND user_b=GREATEST(?,?) AND ended_at IS NULL',[userId,other,userId,other]);
  await q('DELETE FROM meetup_follows WHERE (follower_id=? AND followed_id=?) OR (follower_id=? AND followed_id=?)',[userId,other,other,userId]);
}
/** Blocks someone: neither of you sees the other again, and any match ends. */
export async function block(request:Request){
  const {user}=await member(request);
  const body=await request.json().catch(()=>null) as {userId?:unknown}|null;
  const other=Number(body?.userId);
  if(!Number.isInteger(other)||other===user.id)throw new MeetupError(400,'Choose someone to block.');
  if(!(await q<RowDataPacket[]>('SELECT 1 FROM meetup_profiles WHERE user_id=?',[other])).length)throw new MeetupError(404,'This person is no longer on Veyra Meetup.');
  await blockUser(user.id,other);
  return {ok:true};
}
/** Reports someone to the moderators, and blocks them. */
export async function report(request:Request){
  const {user}=await member(request);
  const body=await request.json().catch(()=>null) as {userId?:unknown;postId?:unknown;reason?:unknown;details?:unknown}|null;
  let other=Number(body?.userId);const reason=String(body?.reason||''), postId=Number(body?.postId)|0;
  if(postId){
    const post=(await q<(RowDataPacket&{user_id:number})[]>('SELECT user_id FROM meetup_posts WHERE id=?',[postId]))[0];
    if(!post)throw new MeetupError(404,'That post is already gone.');
    other=post.user_id;
  }
  if(!Number.isInteger(other)||other===user.id)throw new MeetupError(400,'Choose someone to report.');
  if(!(REPORT_REASONS as readonly string[]).includes(reason))throw new MeetupError(400,'Choose a reason for your report.');
  if(!(await q<RowDataPacket[]>('SELECT 1 FROM meetup_profiles WHERE user_id=?',[other])).length)throw new MeetupError(404,'This person is no longer on Veyra Meetup.');
  await q('INSERT INTO meetup_reports (reporter_id,reported_id,reason,details,post_id) VALUES (?,?,?,?,?)',[user.id,other,reason,clean(body?.details,1000),postId||null]);
  await blockUser(user.id,other);
  return {ok:true};
}

/** Deletes the Veyra account and everything Veyra Meetup holds about it: profile, photos, likes, matches and messages. */
export async function deleteAccount(request:Request){
  const user=await signedIn(request);
  await ensureSchema();
  await query('DELETE FROM users WHERE id=?',[user.id]);
  return {ok:true};
}

/* ---------- Moderation (admin key) ---------- */
export async function openReports(){
  const rows=await q<(RowDataPacket&{id:number;reporter_id:number|null;reported_id:number;reason:string;details:string;created_at:Date;name:string|null;banned:number|null;reports:number;post_id:number|null})[]>(`
    SELECT r.*, p.name, p.banned, (SELECT COUNT(*) FROM meetup_reports x WHERE x.reported_id=r.reported_id) AS reports
    FROM meetup_reports r LEFT JOIN meetup_profiles p ON p.user_id=r.reported_id
    WHERE r.status='open' ORDER BY r.created_at LIMIT 200`);
  const list=[];
  for(const r of rows)list.push({id:r.id,reason:r.reason,details:r.details,at:r.created_at,reportedId:r.reported_id,name:r.name,banned:!!r.banned,
    totalReports:Number(r.reports),photos:await photoIds(r.reported_id),postId:r.post_id});
  return {reports:list};
}
/** A moderator's decision: dismiss the report, remove one photo, or ban the account (hidden from everyone). */
export async function resolveReport(id:number,action:'dismiss'|'ban'|'remove-photo'|'remove-post',photoId?:number){
  const r=(await q<(RowDataPacket&{reported_id:number;post_id:number|null})[]>('SELECT reported_id,post_id FROM meetup_reports WHERE id=?',[id]))[0];
  if(!r)throw new MeetupError(404,'Report not found.');
  if(action==='ban'){
    await q('UPDATE meetup_profiles SET banned=1 WHERE user_id=?',[r.reported_id]);
    await q('UPDATE meetup_matches SET ended_at=UTC_TIMESTAMP() WHERE (user_a=? OR user_b=?) AND ended_at IS NULL',[r.reported_id,r.reported_id]);
    await q("UPDATE meetup_reports SET status='actioned',resolved_at=UTC_TIMESTAMP() WHERE reported_id=? AND status='open'",[r.reported_id]);
  }else if(action==='remove-post'){
    await q('UPDATE meetup_posts SET removed=1 WHERE id=? AND user_id=?',[r.post_id??0,r.reported_id]);
    await q("UPDATE meetup_reports SET status='actioned',resolved_at=UTC_TIMESTAMP() WHERE id=?",[id]);
  }else if(action==='remove-photo'){
    await q('UPDATE meetup_photos SET removed=1 WHERE id=? AND user_id=?',[photoId??0,r.reported_id]);
    await q("UPDATE meetup_reports SET status='actioned',resolved_at=UTC_TIMESTAMP() WHERE id=?",[id]);
  }else await q("UPDATE meetup_reports SET status='dismissed',resolved_at=UTC_TIMESTAMP() WHERE id=?",[id]);
  return {ok:true};
}
/** A post's photo for moderators, including removed ones. */
export async function moderatorPostPhoto(id:number){
  const rows=await q<(RowDataPacket&{photo:Buffer})[]>('SELECT photo FROM meetup_posts WHERE id=?',[id]);
  if(!rows[0])throw new MeetupError(404,'Post not found.');
  return rows[0].photo;
}
/** A photo for moderators, including removed ones. */
export async function moderatorPhoto(id:number){
  const rows=await q<(RowDataPacket&{data:Buffer})[]>('SELECT data FROM meetup_photos WHERE id=?',[id]);
  if(!rows[0])throw new MeetupError(404,'Photo not found.');
  return rows[0].data;
}

/* ---------- Photos are JPEG, high resolution ---------- */
/** Refuses an oversized upload before reading it, so one huge request can't use up the server's memory. */
function tooLarge(request:Request){
  const length=Number(request.headers.get('content-length')||0);
  if(length>MAX_PHOTO_BYTES)throw new MeetupError(413,'That photo is too large. Try another one.');
}
function checkJpeg(data:Buffer){
  if(data.length<1000)throw new MeetupError(400,'That photo couldn’t be read. Try another one.');
  if(data.length>MAX_PHOTO_BYTES)throw new MeetupError(400,'That photo is too large. Try another one.');
  if(!(data[0]===0xff&&data[1]===0xd8&&data[2]===0xff))throw new MeetupError(400,'Photos must be JPEG images.');
}

/* ---------- Posts ---------- */
type PostRow=ProfileRow&{post_id:number;caption:string;posted_at:Date;likes:number;liked:number};
const visibleAuthor=`p.banned=0 AND NOT EXISTS (SELECT 1 FROM meetup_blocks b WHERE (b.blocker_id=? AND b.blocked_id=p.user_id) OR (b.blocker_id=p.user_id AND b.blocked_id=?))`;
async function postsWhere(viewer:number,where:string,params:unknown[],limit:number){
  const rows=await q<PostRow[]>(`
    SELECT p.*, po.id AS post_id, po.caption, po.created_at AS posted_at,
      (SELECT COUNT(*) FROM meetup_post_likes l WHERE l.post_id=po.id) AS likes,
      EXISTS(SELECT 1 FROM meetup_post_likes l WHERE l.post_id=po.id AND l.user_id=?) AS liked
    FROM meetup_posts po JOIN meetup_profiles p ON p.user_id=po.user_id
    WHERE po.removed=0 AND ${visibleAuthor} AND ${where}
    ORDER BY po.id DESC LIMIT ${limit}`,[viewer,viewer,viewer,...params]);
  const authors=new Map<number,number[]>();
  const list=[];
  for(const r of rows){
    if(!authors.has(r.user_id))authors.set(r.user_id,await photoIds(r.user_id));
    list.push({id:r.post_id,caption:r.caption,at:r.posted_at,likes:Number(r.likes),liked:!!Number(r.liked),mine:r.user_id===viewer,
      author:publicProfile(r,authors.get(r.user_id)!,null)});
  }
  return list;
}
/** Newest posts from members you can see (not paused, unless it's you), 20 at a time: ?before=<post id>.
 *  ?following=1: only posts from people you follow, and your own. */
export async function feed(request:Request){
  const {user}=await member(request);
  const url=new URL(request.url);
  const before=Math.max(0,Number(url.searchParams.get('before'))|0), following=url.searchParams.get('following')==='1';
  const followed=following?' AND (p.user_id=? OR EXISTS (SELECT 1 FROM meetup_follows f WHERE f.follower_id=? AND f.followed_id=p.user_id))':'';
  return {posts:await postsWhere(user.id,'(p.paused=0 OR p.user_id=?) AND (?=0 OR po.id<?)'+followed,[user.id,before,before,...(following?[user.id,user.id]:[])],20)};
}
/** One member's posts, for their profile. */
export async function personPosts(request:Request,personId:number){
  const {user}=await member(request);
  return {posts:await postsWhere(user.id,'p.user_id=?',[personId],30)};
}
/** Shares a post: the body is the JPEG photo, ?caption= the caption. */
export async function createPost(request:Request){
  const {user}=await member(request);
  tooLarge(request);
  const data=Buffer.from(await request.arrayBuffer());
  checkJpeg(data);
  const [{n}]=await q<(RowDataPacket&{n:number})[]>('SELECT COUNT(*) AS n FROM meetup_posts WHERE user_id=? AND created_at>NOW()-INTERVAL 1 DAY',[user.id]);
  if(Number(n)>=DAILY_POSTS)throw new MeetupError(429,`You can share up to ${DAILY_POSTS} posts a day. Try again tomorrow.`);
  const caption=clean(new URL(request.url).searchParams.get('caption'),500);
  const result=await q<ResultSetHeader>('INSERT INTO meetup_posts (user_id,caption,photo) VALUES (?,?,?)',[user.id,caption,data]);
  return {post:(await postsWhere(user.id,'po.id=?',[result.insertId],1))[0]};
}
async function visiblePost(viewer:number,postId:number){
  const rows=await q<(RowDataPacket&{user_id:number})[]>(`SELECT po.user_id FROM meetup_posts po JOIN meetup_profiles p ON p.user_id=po.user_id
    WHERE po.id=? AND po.removed=0 AND ${visibleAuthor}`,[postId,viewer,viewer]);
  if(!rows[0])throw new MeetupError(404,'That post is no longer available.');
  return rows[0];
}
export async function postPhoto(request:Request,postId:number){
  const user=await signedIn(request);
  await visiblePost(user.id,postId);
  return (await q<(RowDataPacket&{photo:Buffer})[]>('SELECT photo FROM meetup_posts WHERE id=?',[postId]))[0].photo;
}
async function postLikes(postId:number,viewer:number){
  const [r]=await q<(RowDataPacket&{likes:number;liked:number})[]>(
    'SELECT COUNT(*) AS likes, SUM(user_id=?) AS liked FROM meetup_post_likes WHERE post_id=?',[viewer,postId]);
  return {likes:Number(r.likes),liked:!!Number(r.liked)};
}
export async function likePost(request:Request,postId:number){
  const {user}=await member(request);
  await visiblePost(user.id,postId);
  await q('INSERT IGNORE INTO meetup_post_likes (post_id,user_id) VALUES (?,?)',[postId,user.id]);
  return postLikes(postId,user.id);
}
export async function unlikePost(request:Request,postId:number){
  const {user}=await member(request);
  await q('DELETE FROM meetup_post_likes WHERE post_id=? AND user_id=?',[postId,user.id]);
  return postLikes(postId,user.id);
}
export async function deletePost(request:Request,postId:number){
  const {user}=await member(request);
  const result=await q<ResultSetHeader>('UPDATE meetup_posts SET removed=1 WHERE id=? AND user_id=?',[postId,user.id]);
  if(!result.affectedRows)throw new MeetupError(404,'That post is already gone.');
  return {ok:true};
}

/* ---------- People, follows and message requests ---------- */
async function followCounts(userId:number){
  const [r]=await q<(RowDataPacket&{followers:number;following:number})[]>(`SELECT
    (SELECT COUNT(*) FROM meetup_follows f JOIN meetup_profiles p ON p.user_id=f.follower_id WHERE f.followed_id=? AND p.banned=0) AS followers,
    (SELECT COUNT(*) FROM meetup_follows f JOIN meetup_profiles p ON p.user_id=f.followed_id WHERE f.follower_id=? AND p.banned=0) AS following`,[userId,userId]);
  return {followers:Number(r.followers),following:Number(r.following)};
}
/** Someone's profile page: their profile, follower counts, and where you stand with them. */
export async function person(request:Request,personId:number){
  const {user}=await member(request);
  const p=personId===user.id?await profileRow(user.id):await visibleMember(personId,user.id);
  if(!p)throw new MeetupError(404,'This person is no longer available.');
  const [rel]=await q<(RowDataPacket&{following:number;liked:number;match_id:number|null})[]>(`SELECT
    EXISTS(SELECT 1 FROM meetup_follows WHERE follower_id=? AND followed_id=?) AS following,
    EXISTS(SELECT 1 FROM meetup_swipes WHERE from_id=? AND to_id=? AND liked=1) AS liked,
    (SELECT id FROM meetup_matches WHERE user_a=LEAST(?,?) AND user_b=GREATEST(?,?) AND ended_at IS NULL) AS match_id`,
    [user.id,personId,user.id,personId,user.id,personId,user.id,personId]);
  return {person:publicProfile(p,await photoIds(personId),null),...await followCounts(personId),
    isFollowing:!!Number(rel.following),liked:!!Number(rel.liked),matchId:rel.match_id?Number(rel.match_id):null,isMe:personId===user.id};
}
const MAX_FOLLOWING=5000;
export async function follow(request:Request,personId:number){
  const {user}=await member(request);
  if(personId===user.id)throw new MeetupError(400,'You can’t follow yourself.');
  if(!await visibleMember(personId,user.id))throw new MeetupError(404,'This person is no longer available.');
  const [{n}]=await q<(RowDataPacket&{n:number})[]>('SELECT COUNT(*) AS n FROM meetup_follows WHERE follower_id=?',[user.id]);
  if(Number(n)>=MAX_FOLLOWING)throw new MeetupError(400,`You can follow up to ${MAX_FOLLOWING} people.`);
  await q('INSERT IGNORE INTO meetup_follows (follower_id,followed_id) VALUES (?,?)',[user.id,personId]);
  return {isFollowing:true,...await followCounts(personId)};
}
export async function unfollow(request:Request,personId:number){
  const {user}=await member(request);
  await q('DELETE FROM meetup_follows WHERE follower_id=? AND followed_id=?',[user.id,personId]);
  return {isFollowing:false,...await followCounts(personId)};
}
/** Your followers (?list=followers) or the people you follow (?list=following), newest first. */
export async function followList(request:Request){
  const {user}=await member(request);
  const followers=new URL(request.url).searchParams.get('list')==='followers';
  const [mine,theirs]=followers?['followed_id','follower_id']:['follower_id','followed_id'];
  const rows=await q<ProfileRow[]>(`SELECT p.* FROM meetup_follows f JOIN meetup_profiles p ON p.user_id=f.${theirs}
    WHERE f.${mine}=? AND ${visibleAuthor} ORDER BY f.created_at DESC LIMIT 500`,[user.id,user.id,user.id]);
  const people=[];
  for(const row of rows)people.push(publicProfile(row,await photoIds(row.user_id),null));
  return {people};
}
/** Message requests: people who liked you (with the message they sent, if any) and are waiting for your answer.
 *  Accepting is a like back, which opens the chat; declining is a pass, which they never see. */
export async function likesYou(request:Request){
  const {user}=await member(request);
  const rows=await q<(ProfileRow&{note:string|null;liked_at:Date})[]>(`
    SELECT p.*, s.note, s.created_at AS liked_at FROM meetup_swipes s JOIN meetup_profiles p ON p.user_id=s.from_id
    WHERE s.to_id=? AND s.liked=1 AND ${visibleAuthor}
      AND NOT EXISTS (SELECT 1 FROM meetup_swipes mine WHERE mine.from_id=? AND mine.to_id=s.from_id)
      AND NOT EXISTS (SELECT 1 FROM meetup_matches m WHERE m.user_a=LEAST(?,s.from_id) AND m.user_b=GREATEST(?,s.from_id))
    ORDER BY s.created_at DESC LIMIT 100`,[user.id,user.id,user.id,user.id,user.id,user.id]);
  const likes=[];
  for(const row of rows)likes.push({person:publicProfile(row,await photoIds(row.user_id),null),note:row.note||null,at:row.liked_at});
  return {likes};
}

/* ---------- Veyra Meetup Plus ---------- */
export async function plusStatus(userId:number){
  const row=(await q<(RowDataPacket&{expires_at:Date;revoked:number;product_id:string})[]>(
    'SELECT expires_at,revoked,product_id FROM meetup_subscriptions WHERE user_id=?',[userId]))[0];
  const active=!!row&&!row.revoked&&row.expires_at.getTime()>Date.now();
  return {active,until:row&&!row.revoked?row.expires_at:null,product:row?.product_id??null,accountToken:accountToken(userId),
    freeLikes:FREE_DAILY_LIKES,freeMessages:FREE_DAILY_MESSAGES};
}
/** The app sends the signed App Store transaction after a purchase, a renewal or a restore. */
export async function claimPlus(request:Request){
  const {user}=await member(request);
  const body=await request.json().catch(()=>null) as {transaction?:unknown}|null;
  let t;
  try{t=verifyTransaction(String(body?.transaction||''));}
  catch(error){console.warn('Veyra Meetup Plus: rejected a transaction:',(error as Error).message);throw new MeetupError(400,'This purchase couldn’t be verified with the App Store.');}
  if(t.bundleId!==BUNDLE_ID||!PLUS_PRODUCTS.includes(t.productId))throw new MeetupError(400,'This purchase isn’t for Veyra Meetup Plus.');
  if(t.appAccountToken&&t.appAccountToken.toLowerCase()!==accountToken(user.id))throw new MeetupError(403,'This purchase belongs to another Veyra account.');
  const owner=(await q<(RowDataPacket&{user_id:number})[]>('SELECT user_id FROM meetup_subscriptions WHERE original_transaction_id=?',[t.originalTransactionId]))[0];
  if(owner&&owner.user_id!==user.id)throw new MeetupError(403,'This purchase belongs to another Veyra account.');
  const expires=new Date(t.expiresDate??0);
  await q(`INSERT INTO meetup_subscriptions (user_id,original_transaction_id,product_id,environment,expires_at,revoked) VALUES (?,?,?,?,?,?)
    ON DUPLICATE KEY UPDATE original_transaction_id=VALUES(original_transaction_id),product_id=VALUES(product_id),environment=VALUES(environment),
    expires_at=VALUES(expires_at),revoked=VALUES(revoked)`,
    [user.id,t.originalTransactionId,t.productId,t.environment,expires,t.revocationDate?1:0]);
  return {plus:await plusStatus(user.id)};
}
