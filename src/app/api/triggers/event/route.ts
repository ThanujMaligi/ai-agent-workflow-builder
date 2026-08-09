import { NextRequest, NextResponse } from 'next/server';
import { store } from '@/lib/store';

async function handleDatabaseEvent(req: NextRequest) {
  try {
    const orgId = 'org-a-1111';
    const workflowId = 'wf-orga-autonomous-agent';

    const run = await store.triggerWorkflowRun(
      'usr-rohan-owner',
      orgId,
      workflowId,
      'Database Event Trigger (Row Insert)'
    );

    return NextResponse.json({
      event: 'database_event_fired',
      triggered: true,
      workflow_run_id: run.id,
      status: run.status
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  return handleDatabaseEvent(req);
}

export async function POST(req: NextRequest) {
  return handleDatabaseEvent(req);
}
