import { NextRequest, NextResponse } from 'next/server';
import { AgentExecutor, AgentConfig, AgentType } from '@/lib/agents/executor';
import { getAgentPrompt } from '@/lib/agents/prompts';
import { workflowStateManager, WorkflowStatus, NodeStatus } from '@/lib/workflow/state';

export async function POST(request: NextRequest) {
  try {
    const { workflowId, nodes, edges, input = {} } = await request.json();

    if (!workflowId || !nodes || !edges) {
      return NextResponse.json(
        { error: 'Missing required fields: workflowId, nodes, edges' },
        { status: 400 }
      );
    }

    // Create workflow execution
    const executionId = workflowStateManager.createExecution(workflowId, nodes, edges);
    workflowStateManager.startExecution(executionId);

    // Start workflow execution in the background
    executeWorkflow(executionId, input).catch(error => {
      console.error('Workflow execution error:', error);
      workflowStateManager.completeExecution(executionId, error.message);
    });

    return NextResponse.json({
      success: true,
      executionId,
      message: 'Workflow execution started'
    });

  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

async function executeWorkflow(executionId: string, initialInput: any) {
  const execution = workflowStateManager.getExecution(executionId);
  if (!execution) {
    throw new Error('Execution not found');
  }

  try {
    // Execute nodes in dependency order
    while (execution.status === WorkflowStatus.RUNNING) {
      const executableNodes = workflowStateManager.getNextExecutableNodes(executionId);

      if (executableNodes.length === 0) {
        // No more executable nodes - workflow is complete or blocked
        break;
      }

      // Execute nodes in parallel (if they don't depend on each other)
      const nodePromises = executableNodes.map(async (node) => {
        if (node.type === 'agent' && node.agentType) {
          await executeAgentNode(executionId, node, initialInput);
        } else {
          // Handle other node types (trigger, condition, action)
          await executeOtherNode(executionId, node, initialInput);
        }
      });

      await Promise.all(nodePromises);
    }

  } catch (error) {
    workflowStateManager.completeExecution(executionId, error.message);
  }
}

async function executeAgentNode(executionId: string, node: any, initialInput: any) {
  try {
    workflowStateManager.updateNodeStatus(executionId, node.id, NodeStatus.RUNNING);

    // Get agent configuration
    const agentType = node.agentType as AgentType;
    const promptTemplate = getAgentPrompt(agentType);

    const agentConfig: AgentConfig = {
      id: node.agentId || node.id,
      name: node.data.name || agentType,
      type: agentType,
      provider: node.data.provider || 'openai',
      model: promptTemplate.model,
      systemPrompt: promptTemplate.systemPrompt,
      tools: promptTemplate.tools,
      temperature: promptTemplate.temperature,
      maxTokens: promptTemplate.maxTokens
    };

    // Create and execute agent
    const agent = new AgentExecutor(agentConfig);
    const execution = workflowStateManager.getExecution(executionId);

    if (!execution) {
      throw new Error('Execution not found');
    }

    const context = {
      workflowId: execution.workflowId,
      nodeId: node.id,
      input: { ...initialInput, ...node.data.input },
      previousResults: execution.results,
      metadata: node.data.metadata || {}
    };

    const result = await agent.execute(context);

    if (result.success) {
      workflowStateManager.updateNodeStatus(
        executionId,
        node.id,
        NodeStatus.COMPLETED,
        result.output
      );
    } else {
      workflowStateManager.updateNodeStatus(
        executionId,
        node.id,
        NodeStatus.FAILED,
        undefined,
        result.error
      );
    }

  } catch (error) {
    workflowStateManager.updateNodeStatus(
      executionId,
      node.id,
      NodeStatus.FAILED,
      undefined,
      error.message
    );
  }
}

async function executeOtherNode(executionId: string, node: any, initialInput: any) {
  try {
    workflowStateManager.updateNodeStatus(executionId, node.id, NodeStatus.RUNNING);

    // Simple implementation for non-agent nodes
    let result: any = {};

    switch (node.type) {
      case 'trigger':
        result = { triggered: true, timestamp: new Date().toISOString(), input: initialInput };
        break;

      case 'condition':
        const condition = node.data.condition || 'true';
        result = { conditionMet: eval(condition), condition };
        break;

      case 'action':
        result = { action: node.data.action, executed: true };
        break;

      default:
        result = { type: node.type, processed: true };
    }

    // Simulate some processing time
    await new Promise(resolve => setTimeout(resolve, 500));

    workflowStateManager.updateNodeStatus(
      executionId,
      node.id,
      NodeStatus.COMPLETED,
      result
    );

  } catch (error) {
    workflowStateManager.updateNodeStatus(
      executionId,
      node.id,
      NodeStatus.FAILED,
      undefined,
      error.message
    );
  }
}