import { redirect } from 'next/navigation';
export default async function Home({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
 const { q } = await searchParams;
 redirect(q ? '/ask?q=' + encodeURIComponent(q) : '/ask');
}
