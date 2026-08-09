import { NextRequest, NextResponse } from 'next/server';
import { store } from '@/lib/store';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { userId, orgId, workflowId, triggeredBy } = body;

    if (!userId || !orgId || !workflowId) {
      return NextResponse.json(
        { error: 'Missing required parameters: userId, orgId, workflowId' },
        { status: 400 }
      );
    }

    const run = await store.triggerWorkflowRun(userId, orgId, workflowId, triggeredBy || 'Hasura Action');

    return NextResponse.json({
      success: true,
      workflow_run_id: run.id,
      status: run.status,
      message: 'Workflow run triggered successfully'
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to trigger workflow run' },
      { status: error.message?.includes('SECURITY ALERT') ? 403 : 400 }
    );
  }
}
