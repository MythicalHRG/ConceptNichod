import { NextResponse } from 'next/server';
import { z } from 'zod';
import { runFinalAnalysisAction } from '@/app/actions';
import { getClientIp } from '@/lib/ip';
import { checkDistributedRateLimit } from '@/lib/distributed-rate-limiter';
import { readBoundedJson } from '@/lib/request-body';

const MAX_BODY_BYTES = 150_000;

const AnswerSchema = z.object({
  question: z.string().max(500),
  answer: z.string().max(5000),
});

const AnalysisSchema = z.object({ topicId: z.string().min(1, "topicId is required").max(64), writtenAnswers: z.array(AnswerSchema).max(10).optional().default([]), spokenAnswers: z.array(AnswerSchema).max(11).optional().default([]) });

export async function POST(req: Request) {
  try {
    // Authentication and per-user throttling are enforced by the server action.
    const ip = getClientIp(req.headers);
    const ipRateStatus = await checkDistributedRateLimit("gen-analysis-ip:" + ip, 25, 60 * 1000);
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

    const parseResult = AnalysisSchema.safeParse(parsedBody.data);
    if (!parseResult.success) {
      return NextResponse.json(
        { error: 'Invalid request body', details: parseResult.error.flatten() },
        { status: 400 }
      );
    }

    const {
      topicName,
      classLevel,
      summary,
      writtenAnswers,
      spokenAnswers,
      topicId,
    } = parseResult.data;

    if (!topicName.trim() || !classLevel.trim() || !summary.trim() || !topicId.trim()) {
      return NextResponse.json(
        { error: 'Required analysis fields cannot be blank.' },
        { status: 400 }
      );
    }

    const result = await runFinalAnalysisAction(writtenAnswers, spokenAnswers, topicId.trim());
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
    console.error('Generate analysis error:', error);
    return NextResponse.json({ error: 'Failed to generate analysis. Please try again.' }, { status: 500 });
  }
}
