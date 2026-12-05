import 'server-only';
const local={window:0,count:0};
export async function rateLimit() {
 const window=Math.floor(Date.now()/60000), url=process.env.UPSTASH_REDIS_REST_URL, token=process.env.UPSTASH_REDIS_REST_TOKEN;
 if(url && token) {
 const res=await fetch(url.replace(/\/$/,'')+'/eval',{method:'POST',headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'},body:JSON.stringify(["local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('EXPIRE',KEYS[1],120) end; return n",'1',`gemini-practice:${window}`]),cache:'no-store',signal:AbortSignal.timeout(5000)});
 if(!res.ok) throw Error('Rate limiter unavailable'); const data=await res.json(); if(data.error || typeof data.result!=='number') throw Error('Rate limiter unavailable'); return data.result<=10;
 }
 if(process.env.NODE_ENV==='production') throw Error('Shared rate limiter required');
 if(local.window!==window){local.window=window;local.count=0;} return ++local.count<=10;
}
