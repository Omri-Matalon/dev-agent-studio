import { Node, Edge } from 'reactflow';

export interface AgentType {
  id: string;
  name: string;
  description: string;
  category: 'engineering' | 'design' | 'marketing' | 'qa' | 'devops';
  type: string;
  icon: string;
  color: string;
  capabilities: string[];
  inputs: AgentInput[];
  outputs: AgentOutput[];
  config: AgentConfig;
}

export interface AgentInput {
  key: string;
  label: string;
  type: 'text' | 'number' | 'boolean' | 'file' | 'json' | 'array';
  required: boolean;
  description?: string;
  defaultValue?: any;
  validation?: {
    min?: number;
    max?: number;
    pattern?: string;
  };
}

export interface AgentOutput {
  key: string;
  label: string;
  type: 'text' | 'number' | 'boolean' | 'file' | 'json' | 'array';
  description?: string;
}

export interface AgentConfig {
  model?: string;
  temperature?: number;
  maxTokens?: number;
  timeout?: number;
  retries?: number;
  tools?: string[];
  integrations?: string[];
  environment?: Record<string, string>;
}

export interface WorkflowNode extends Node {
  data: {
    agentId: string;
    agentType: string;
    label: string;
    inputs: Record<string, any>;
    outputs?: Record<string, any>;
    status?: 'idle' | 'running' | 'completed' | 'error';
    executionTime?: number;
    logs?: string[];
    error?: string;
  };
}

export interface WorkflowEdge extends Edge {
  data?: {
    condition?: string;
    transform?: string;
  };
}

export interface WorkflowExecution {
  id: string;
  workflowId: string;
  status: 'running' | 'completed' | 'failed' | 'cancelled';
  startedAt: Date;
  completedAt?: Date;
  duration?: number;
  nodes: NodeExecution[];
  logs: ExecutionLog[];
  results?: Record<string, any>;
}

export interface NodeExecution {
  id: string;
  nodeId: string;
  agentId: string;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'skipped';
  startedAt?: Date;
  completedAt?: Date;
  duration?: number;
  input?: Record<string, any>;
  output?: Record<string, any>;
  logs?: string[];
  error?: string;
}

export interface ExecutionLog {
  id: string;
  timestamp: Date;
  level: 'info' | 'warn' | 'error' | 'debug';
  message: string;
  nodeId?: string;
  agentId?: string;
  metadata?: Record<string, any>;
}

export interface Integration {
  id: string;
  name: string;
  type: 'github' | 'gitlab' | 'jira' | 'slack' | 'discord' | 'vercel' | 'netlify';
  icon: string;
  description: string;
  config: Record<string, any>;
  isActive: boolean;
  capabilities: string[];
}

export interface SprintConfig {
  duration: number; // days
  phases: SprintPhase[];
  goals: string[];
  deliverables: string[];
}

export interface SprintPhase {
  name: string;
  duration: number; // hours
  description: string;
  agents: string[];
  tasks: string[];
}

export interface CollaborationEvent {
  id: string;
  type: 'workflow_started' | 'workflow_completed' | 'agent_triggered' | 'user_joined' | 'message_sent';
  timestamp: Date;
  userId?: string;
  workflowId?: string;
  data: Record<string, any>;
}