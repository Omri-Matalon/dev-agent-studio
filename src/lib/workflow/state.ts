export enum WorkflowStatus {
  IDLE = 'idle',
  RUNNING = 'running',
  PAUSED = 'paused',
  COMPLETED = 'completed',
  FAILED = 'failed',
  CANCELLED = 'cancelled'
}

export enum NodeStatus {
  PENDING = 'pending',
  RUNNING = 'running',
  COMPLETED = 'completed',
  FAILED = 'failed',
  SKIPPED = 'skipped'
}

export interface WorkflowNode {
  id: string;
  type: 'agent' | 'trigger' | 'condition' | 'action';
  agentType?: string;
  agentId?: string;
  position: { x: number; y: number };
  data: Record<string, any>;
  status: NodeStatus;
  result?: any;
  error?: string;
  executionTime?: number;
  startedAt?: Date;
  completedAt?: Date;
}

export interface WorkflowEdge {
  id: string;
  source: string;
  target: string;
  type: string;
  condition?: string;
  data?: Record<string, any>;
}

export interface WorkflowExecution {
  id: string;
  workflowId: string;
  status: WorkflowStatus;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  currentNode?: string;
  results: Record<string, any>;
  metadata: Record<string, any>;
  startedAt: Date;
  completedAt?: Date;
  totalExecutionTime?: number;
  error?: string;
}

export interface WorkflowStateUpdate {
  executionId: string;
  nodeId?: string;
  status?: WorkflowStatus;
  nodeStatus?: NodeStatus;
  result?: any;
  error?: string;
  metadata?: Record<string, any>;
}

export class WorkflowStateManager {
  private executions = new Map<string, WorkflowExecution>();
  private subscribers = new Set<(update: WorkflowStateUpdate) => void>();

  createExecution(workflowId: string, nodes: WorkflowNode[], edges: WorkflowEdge[]): string {
    const executionId = `exec_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const execution: WorkflowExecution = {
      id: executionId,
      workflowId,
      status: WorkflowStatus.IDLE,
      nodes: nodes.map(node => ({ ...node, status: NodeStatus.PENDING })),
      edges,
      results: {},
      metadata: {},
      startedAt: new Date()
    };

    this.executions.set(executionId, execution);
    return executionId;
  }

  startExecution(executionId: string): void {
    const execution = this.executions.get(executionId);
    if (!execution) {
      throw new Error(`Execution not found: ${executionId}`);
    }

    execution.status = WorkflowStatus.RUNNING;
    execution.startedAt = new Date();

    this.notifySubscribers({
      executionId,
      status: WorkflowStatus.RUNNING
    });
  }

  updateNodeStatus(
    executionId: string,
    nodeId: string,
    status: NodeStatus,
    result?: any,
    error?: string
  ): void {
    const execution = this.executions.get(executionId);
    if (!execution) {
      throw new Error(`Execution not found: ${executionId}`);
    }

    const node = execution.nodes.find(n => n.id === nodeId);
    if (!node) {
      throw new Error(`Node not found: ${nodeId}`);
    }

    const now = new Date();

    node.status = status;
    if (result !== undefined) {
      node.result = result;
      execution.results[nodeId] = result;
    }
    if (error) {
      node.error = error;
    }

    switch (status) {
      case NodeStatus.RUNNING:
        node.startedAt = now;
        execution.currentNode = nodeId;
        break;
      case NodeStatus.COMPLETED:
      case NodeStatus.FAILED:
      case NodeStatus.SKIPPED:
        node.completedAt = now;
        if (node.startedAt) {
          node.executionTime = now.getTime() - node.startedAt.getTime();
        }
        if (execution.currentNode === nodeId) {
          execution.currentNode = undefined;
        }
        break;
    }

    this.notifySubscribers({
      executionId,
      nodeId,
      nodeStatus: status,
      result,
      error
    });

    // Check if workflow is complete
    this.checkWorkflowCompletion(executionId);
  }

  completeExecution(executionId: string, error?: string): void {
    const execution = this.executions.get(executionId);
    if (!execution) {
      throw new Error(`Execution not found: ${executionId}`);
    }

    const now = new Date();
    execution.completedAt = now;
    execution.totalExecutionTime = now.getTime() - execution.startedAt.getTime();

    if (error) {
      execution.status = WorkflowStatus.FAILED;
      execution.error = error;
    } else {
      execution.status = WorkflowStatus.COMPLETED;
    }

    this.notifySubscribers({
      executionId,
      status: execution.status,
      error
    });
  }

  pauseExecution(executionId: string): void {
    const execution = this.executions.get(executionId);
    if (!execution) {
      throw new Error(`Execution not found: ${executionId}`);
    }

    execution.status = WorkflowStatus.PAUSED;

    this.notifySubscribers({
      executionId,
      status: WorkflowStatus.PAUSED
    });
  }

  cancelExecution(executionId: string): void {
    const execution = this.executions.get(executionId);
    if (!execution) {
      throw new Error(`Execution not found: ${executionId}`);
    }

    execution.status = WorkflowStatus.CANCELLED;
    execution.completedAt = new Date();

    // Cancel all pending/running nodes
    execution.nodes.forEach(node => {
      if (node.status === NodeStatus.PENDING || node.status === NodeStatus.RUNNING) {
        node.status = NodeStatus.SKIPPED;
      }
    });

    this.notifySubscribers({
      executionId,
      status: WorkflowStatus.CANCELLED
    });
  }

  getExecution(executionId: string): WorkflowExecution | undefined {
    return this.executions.get(executionId);
  }

  getAllExecutions(): WorkflowExecution[] {
    return Array.from(this.executions.values());
  }

  getExecutionsByWorkflow(workflowId: string): WorkflowExecution[] {
    return Array.from(this.executions.values())
      .filter(exec => exec.workflowId === workflowId);
  }

  subscribe(callback: (update: WorkflowStateUpdate) => void): () => void {
    this.subscribers.add(callback);
    return () => this.subscribers.delete(callback);
  }

  private checkWorkflowCompletion(executionId: string): void {
    const execution = this.executions.get(executionId);
    if (!execution) return;

    const allNodes = execution.nodes;
    const completedNodes = allNodes.filter(node =>
      node.status === NodeStatus.COMPLETED ||
      node.status === NodeStatus.FAILED ||
      node.status === NodeStatus.SKIPPED
    );

    if (completedNodes.length === allNodes.length) {
      const hasFailedNodes = allNodes.some(node => node.status === NodeStatus.FAILED);
      this.completeExecution(executionId, hasFailedNodes ? 'One or more nodes failed' : undefined);
    }
  }

  private notifySubscribers(update: WorkflowStateUpdate): void {
    this.subscribers.forEach(callback => {
      try {
        callback(update);
      } catch (error) {
        console.error('Error notifying workflow state subscriber:', error);
      }
    });
  }

  // Utility methods
  getNodesByStatus(executionId: string, status: NodeStatus): WorkflowNode[] {
    const execution = this.executions.get(executionId);
    return execution ? execution.nodes.filter(node => node.status === status) : [];
  }

  getNextExecutableNodes(executionId: string): WorkflowNode[] {
    const execution = this.executions.get(executionId);
    if (!execution) return [];

    // Find nodes that are pending and have all their dependencies completed
    const pendingNodes = this.getNodesByStatus(executionId, NodeStatus.PENDING);
    const completedNodes = this.getNodesByStatus(executionId, NodeStatus.COMPLETED);
    const completedNodeIds = new Set(completedNodes.map(node => node.id));

    return pendingNodes.filter(node => {
      // Get all incoming edges for this node
      const incomingEdges = execution.edges.filter(edge => edge.target === node.id);

      // If no incoming edges, node can be executed (it's a starting node)
      if (incomingEdges.length === 0) return true;

      // Check if all source nodes of incoming edges are completed
      return incomingEdges.every(edge => completedNodeIds.has(edge.source));
    });
  }

  getExecutionStats(executionId: string) {
    const execution = this.executions.get(executionId);
    if (!execution) return null;

    const totalNodes = execution.nodes.length;
    const completedNodes = this.getNodesByStatus(executionId, NodeStatus.COMPLETED).length;
    const failedNodes = this.getNodesByStatus(executionId, NodeStatus.FAILED).length;
    const runningNodes = this.getNodesByStatus(executionId, NodeStatus.RUNNING).length;
    const pendingNodes = this.getNodesByStatus(executionId, NodeStatus.PENDING).length;

    return {
      totalNodes,
      completedNodes,
      failedNodes,
      runningNodes,
      pendingNodes,
      progress: totalNodes > 0 ? (completedNodes / totalNodes) * 100 : 0,
      status: execution.status,
      startedAt: execution.startedAt,
      completedAt: execution.completedAt,
      totalExecutionTime: execution.totalExecutionTime
    };
  }
}

// Global state manager instance
export const workflowStateManager = new WorkflowStateManager();