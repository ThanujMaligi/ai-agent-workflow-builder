import { NextRequest, NextResponse } from 'next/server';
import { store } from '@/lib/store';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { userId, orgId, workflowRunId, stepRunId } = body;

    if (!userId || !orgId || !workflowRunId || !stepRunId) {
      return NextResponse.json(
        { error: 'Missing parameters: userId, orgId, workflowRunId, stepRunId' },
        { status: 400 }
      );
    }

    const run = await store.approveStep(userId, orgId, workflowRunId, stepRunId);

    return NextResponse.json({
      success: true,
      workflow_run_id: run.id,
      status: run.status,
      message: 'Step approved and workflow run resumed'
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to approve step' },
      { status: error.message?.includes('SECURITY ALERT') ? 403 : 400 }
    );
  }
}
