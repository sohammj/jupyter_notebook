import {handleGeneration} from '../../../lib/handle-generation';
export const runtime = 'nodejs';
export const maxDuration = 60;
export async function POST(req: Request) { return handleGeneration(req); }
