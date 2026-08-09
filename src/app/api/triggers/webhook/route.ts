import { NextRequest, NextResponse } from 'next/server';
import { store } from '@/lib/store';

async function handleWebhook(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const workflowId = searchParams.get('wf') || 'wf-orga-autonomous-agent';
    const orgId = searchParams.get('org') || 'org-a-1111';

    // Inbound Webhook triggers workflow run automatically
    const run = await store.triggerWorkflowRun(
      'usr-rohan-owner', 
      orgId, 
      workflowId, 
      'Inbound Webhook Trigger'
    );

    return NextResponse.json({
      event: 'webhook_received',
      triggered: true,
      workflow_run_id: run.id,
      status: run.status
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  return handleWebhook(req);
}

export async function POST(req: NextRequest) {
  return handleWebhook(req);
}
