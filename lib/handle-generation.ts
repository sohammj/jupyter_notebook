import 'server-only';
import {createHash,timingSafeEqual} from 'node:crypto';
import {rateLimit} from './rate-limit';
const error=(message:string,status:number,headers={})=>Response.json({error:message},{status,headers:{'Cache-Control':'no-store',...headers}});
export async function handleGeneration(req:Request, requireAuth = true) {
 const secret=process.env.APP_ACCESS_TOKEN,key=process.env.GEMINI_API_KEY;
 if(!key || (requireAuth && (!secret || secret.length<32))) return error('Server setup incomplete. Check environment variables.',503);
 const hash=(s:string)=>createHash('sha256').update(s).digest();
 if(requireAuth && !timingSafeEqual(hash(req.headers.get('authorization')||''),hash(`Bearer ${secret}`))) return error('Invalid app access token.',401);
 if(!req.headers.get('content-type')?.toLowerCase().startsWith('application/json')) return error('Send JSON.',415);
 const reader=req.body?.getReader(); if(!reader)return error('Prompt required.',400);
 const chunks:Uint8Array[]=[]; let size=0;
 try {while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>20000){await reader.cancel();return error('Request too large.',413);}chunks.push(value);}}catch{return error('Could not read request.',400);}
 let prompt:unknown;try{prompt=JSON.parse(Buffer.concat(chunks).toString('utf8'))?.prompt;}catch{return error('Invalid JSON.',400);}
 if(typeof prompt!=='string'||!prompt.trim()||prompt.length>4000)return error('Prompt must contain 1–4000 characters.',400);
 try{if(!await rateLimit())return error('Limit reached: 10 requests per minute.',429,{'Retry-After':'60'});}catch{return error('Rate limiter unavailable. Check server configuration.',503);}
 const model=process.env.GEMINI_MODEL||'gemini-3.5-flash-lite';if(!/^[a-zA-Z0-9._-]+$/.test(model))return error('Invalid model configuration.',503);
 try {
 const res=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},body:JSON.stringify({systemInstruction:{parts:[{text:'Answer directly in plain text that is easy to copy. Avoid Markdown headings, bold markers, and code fences. For coding questions, include complete code with correct indentation.'}]},contents:[{role:'user',parts:[{text:prompt.trim()}]}],generationConfig:{maxOutputTokens:8192}}),cache:'no-store',signal:AbortSignal.timeout(45000)});
 if(!res.ok)return error(res.status===429?'Gemini quota reached. Try again later.':'Gemini request failed. Check API key and model access.',res.status===429?429:502);
 const data=await res.json();const text=data.candidates?.[0]?.content?.parts?.filter((p:{thought?:boolean})=>!p.thought).map((p:{text?:string})=>p.text||'').join('');
 if(!text)return error('Gemini returned no text; the prompt may have been blocked.',502);
 return Response.json({text,finishReason:data.candidates?.[0]?.finishReason || null},{headers:{'Cache-Control':'no-store'}});
 }catch{return error('Gemini could not be reached or timed out.',502);}
}
