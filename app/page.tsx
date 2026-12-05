'use client';
import {useState} from 'react';
export default function Home() {
 const [token,T]=useState(''), [prompt,P]=useState(''), [answer,A]=useState(''), [busy,B]=useState(false);
 async function submit(e:React.FormEvent<HTMLFormElement>) { e.preventDefault(); B(true); A(''); try {
 const res=await fetch('/api/generate',{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${token}`},body:JSON.stringify({prompt})});
 const data=await res.json(); A(res.ok?data.text:data.error || 'Request failed.');
 } catch { A('Could not connect. Check your internet connection.'); } finally {B(false);} }
 return <main><p className="eyebrow">STUDY / BUILD / EXPLORE</p><h1>Gemini Practice</h1><p>For permitted study and coding practice. Internet access is required.</p><form onSubmit={submit}><label htmlFor="token">App access token</label><input id="token" type="password" autoComplete="off" required value={token} onChange={e=>T(e.target.value)}/><small>Enter your app token, not your Gemini API key. Stored only in this page’s memory.</small><label htmlFor="prompt">What would you like to practice?</label><textarea id="prompt" rows={7} maxLength={4000} required value={prompt} onChange={e=>P(e.target.value)} placeholder="Explain binary search with an example…"/><button disabled={busy || !token || !prompt.trim()}>{busy?'Thinking…':'Send prompt'}</button></form><section aria-live="polite" aria-busy={busy}><h2>Response</h2><pre>{answer || 'Your response will appear here.'}</pre></section><footer>Use only where AI assistance is permitted. Follow your institution’s assessment rules.</footer></main>;
}
