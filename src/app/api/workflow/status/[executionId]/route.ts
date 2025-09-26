import { NextRequest, NextResponse } from 'next/server';
import { workflowStateManager } from '@/lib/workflow/state';

export async function GET(
  request: NextRequest,
  { params }: { params: { executionId: string } }
) {
  try {
    const { executionId } = params;

    const execution = workflowStateManager.getExecution(executionId);
    if (!execution) {
      return NextResponse.json(
        { error: 'Execution not found' },
        { status: 404 }
      );
    }

    const stats = workflowStateManager.getExecutionStats(executionId);

    return NextResponse.json({
      success: true,
      execution: {
        id: execution.id,
        workflowId: execution.workflowId,
        status: execution.status,
        currentNode: execution.currentNode,
        nodes: execution.nodes,
        results: execution.results,
        metadata: execution.metadata,
        startedAt: execution.startedAt,
        completedAt: execution.completedAt,
        totalExecutionTime: execution.totalExecutionTime,
        error: execution.error
      },
      stats
    });

  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}