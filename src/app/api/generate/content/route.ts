import { NextResponse } from 'next/server';
import { z } from 'zod';
import { generateContentAction } from '@/app/actions';
import { getClientIp } from '@/lib/ip';
import { checkDistributedRateLimit } from '@/lib/distributed-rate-limiter';
import { readBoundedJson } from '@/lib/request-body';

const MAX_BODY_BYTES = 16_000;

const ContentSchema = z.object({ topicId: z.string().min(1, "topicId is required").max(64) });

export async function POST(req: Request) {
  try {
    // Authentication and per-user throttling are enforced by the server action.
    const ip = getClientIp(req.headers);
    const ipRateStatus = await checkDistributedRateLimit("gen-ip:" + ip, 25, 60 * 1000);
    if (!ipRateStatus.success) {
      return NextResponse.json(
        { error: "Too many requests from this network. Please wait before trying again." },
        { status: 429, headers: { "Retry-After": String(Math.max(1, Math.ceil(ipRateStatus.resetMs / 1000))) } }
      );
    }

    const parsedBody = await readBoundedJson(req, MAX_BODY_BYTES);
    if (!parsedBody.ok) {
      return NextResponse.json({ error: parsedBody.error }, { status: parsedBody.status });
    }

    const parseResult = ContentSchema.safeParse(parsedBody.data);
    if (!parseResult.success) {
      return NextResponse.json(
        { error: 'Invalid request body', details: parseResult.error.flatten() },
        { status: 400 }
      );
    }

    const { topicId } = parseResult.data;
    if (!topicId.trim() || !topicName.trim() || !classLevel.trim()) {
      return NextResponse.json(
        { error: 'Required content fields cannot be blank.' },
        { status: 400 }
      );
    }

    const result = await generateContentAction(topicId.trim());
    return NextResponse.json(result);
  } catch (error: any) {
    const message = typeof error?.message === 'string' ? error.message : '';
    if (message === 'Not authenticated' || message === 'Unauthorized' || message.includes('log in')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (message.includes('Access denied') || message.includes('suspended') || message.includes('Topic not found')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    if (message.includes('Too many') || message.includes('Rate limit')) {
      return NextResponse.json({ error: 'Rate limit exceeded. Please try again later.' }, { status: 429 });
    }
    console.error('Generate content error:', error);
    return NextResponse.json({ error: 'Failed to generate content. Please try again.' }, { status: 500 });
  }
}
