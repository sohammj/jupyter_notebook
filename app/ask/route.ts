import 'server-only';
import { handleGeneration } from '../../lib/handle-generation';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;
const plain = (body: string, status = 200) => new Response(body, {
  status,
  headers: {
    'Content-Type': 'text/plain; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'X-Robots-Tag': 'noindex, nofollow',
    'Referrer-Policy': 'no-referrer',
  },
});
export async function GET(req: Request) {
  const url = new URL(req.url);
  const prompt = url.searchParams.get('q');
  if (!prompt?.trim()) return plain(`Type your question in the URL:\n\n${url.origin}/ask?q=Explain binary search\n\nFor special characters such as & or #, use URL encoding (%26 or %23).`);
  const result = await handleGeneration(new Request(new URL('/api/generate', url), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ prompt }),
  }), false);
  const data = await result.json();
  if (!result.ok) return plain(data.error || 'Request failed.', result.status);
  const notice = data.finishReason === 'MAX_TOKENS' ? '\n\n[Gemini reached its output limit. Ask for the remaining part in a separate request.]' : '';
  return plain(data.text + notice);
}
