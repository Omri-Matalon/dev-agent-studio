import { create } from 'zustand';
import { Node, Edge, Connection, addEdge, applyNodeChanges, applyEdgeChanges } from 'reactflow';
import { WorkflowNode, WorkflowEdge, WorkflowExecution, NodeExecution } from '@/types';

interface WorkflowStore {
  // Current workflow state
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  selectedNodes: string[];
  selectedEdges: string[];
  
  // Workflow metadata
  workflowId: string | null;
  workflowName: string;
  workflowDescription: string;
  isExecuting: boolean;
  
  // Execution state
  currentExecution: WorkflowExecution | null;
  executionHistory: WorkflowExecution[];
  
  // Actions
  setNodes: (nodes: WorkflowNode[]) => void;
  setEdges: (edges: WorkflowEdge[]) => void;
  onNodesChange: (changes: any[]) => void;
  onEdgesChange: (changes: any[]) => void;
  onConnect: (connection: Connection) => void;
  
  addNode: (node: Omit<WorkflowNode, 'id'> & { id?: string }) => void;
  removeNode: (nodeId: string) => void;
  updateNodeData: (nodeId: string, data: Partial<WorkflowNode['data']>) => void;
  
  setSelectedNodes: (nodeIds: string[]) => void;
  setSelectedEdges: (edgeIds: string[]) => void;
  
  // Workflow management
  loadWorkflow: (workflowId: string) => Promise<void>;
  saveWorkflow: () => Promise<void>;
  createWorkflow: (name: string, description?: string) => void;
  
  // Execution
  executeWorkflow: () => Promise<void>;
  stopExecution: () => void;
  updateNodeExecution: (nodeId: string, execution: Partial<NodeExecution>) => void;
  
  // History
  addExecutionToHistory: (execution: WorkflowExecution) => void;
  clearHistory: () => void;
  
  // Reset
  reset: () => void;
}

const initialNodes: WorkflowNode[] = [];
const initialEdges: WorkflowEdge[] = [];

export const useWorkflowStore = create<WorkflowStore>((set, get) => ({
  // Initial state
  nodes: initialNodes,
  edges: initialEdges,
  selectedNodes: [],
  selectedEdges: [],
  workflowId: null,
  workflowName: 'Untitled Workflow',
  workflowDescription: '',
  isExecuting: false,
  currentExecution: null,
  executionHistory: [],
  
  // Node and edge management
  setNodes: (nodes) => set({ nodes }),
  setEdges: (edges) => set({ edges }),
  
  onNodesChange: (changes) => {
    set({
      nodes: applyNodeChanges(changes, get().nodes) as WorkflowNode[],
    });
  },
  
  onEdgesChange: (changes) => {
    set({
      edges: applyEdgeChanges(changes, get().edges) as WorkflowEdge[],
    });
  },
  
  onConnect: (connection) => {
    set({
      edges: addEdge(connection, get().edges) as WorkflowEdge[],
    });
  },
  
  addNode: (nodeData) => {
    const id = nodeData.id || `node_${Date.now()}`;
    const newNode: WorkflowNode = {
      id,
      type: 'agent',
      position: { x: 100, y: 100 },
      ...nodeData,
    };
    set({ nodes: [...get().nodes, newNode] });
  },
  
  removeNode: (nodeId) => {
    const { nodes, edges } = get();
    set({
      nodes: nodes.filter(node => node.id !== nodeId),
      edges: edges.filter(edge => edge.source !== nodeId && edge.target !== nodeId),
    });
  },
  
  updateNodeData: (nodeId, data) => {
    const { nodes } = get();
    set({
      nodes: nodes.map(node => 
        node.id === nodeId 
          ? { ...node, data: { ...node.data, ...data } }
          : node
      ),
    });
  },
  
  // Selection management
  setSelectedNodes: (nodeIds) => set({ selectedNodes: nodeIds }),
  setSelectedEdges: (edgeIds) => set({ selectedEdges: edgeIds }),
  
  // Workflow management
  loadWorkflow: async (workflowId) => {
    try {
      // TODO: Implement API call to load workflow
      const response = await fetch(`/api/workflows/${workflowId}`);
      const workflow = await response.json();
      
      set({
        workflowId,
        workflowName: workflow.name,
        workflowDescription: workflow.description || '',
        nodes: workflow.flowData?.nodes || [],
        edges: workflow.flowData?.edges || [],
      });
    } catch (error) {
      console.error('Failed to load workflow:', error);
    }
  },
  
  saveWorkflow: async () => {
    const { workflowId, workflowName, workflowDescription, nodes, edges } = get();
    
    try {
      const flowData = { nodes, edges };
      const method = workflowId ? 'PUT' : 'POST';
      const url = workflowId ? `/api/workflows/${workflowId}` : '/api/workflows';
      
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: workflowName,
          description: workflowDescription,
          flowData,
        }),
      });
      
      const workflow = await response.json();
      
      if (!workflowId) {
        set({ workflowId: workflow.id });
      }
    } catch (error) {
      console.error('Failed to save workflow:', error);
    }
  },
  
  createWorkflow: (name, description = '') => {
    set({
      workflowId: null,
      workflowName: name,
      workflowDescription: description,
      nodes: [],
      edges: [],
      selectedNodes: [],
      selectedEdges: [],
      currentExecution: null,
    });
  },
  
  // Execution management
  executeWorkflow: async () => {
    const { workflowId, nodes, edges } = get();
    
    if (!workflowId) {
      console.error('Cannot execute workflow: no workflow ID');
      return;
    }
    
    set({ isExecuting: true });
    
    try {
      // Create execution record
      const execution: WorkflowExecution = {
        id: `exec_${Date.now()}`,
        workflowId,
        status: 'running',
        startedAt: new Date(),
        nodes: nodes.map(node => ({
          id: `${execution.id}_${node.id}`,
          nodeId: node.id,
          agentId: node.data.agentId,
          status: 'pending',
        })),
        logs: [],
      };
      
      set({ currentExecution: execution });
      
      // TODO: Implement actual workflow execution
      // This would involve calling agents in the correct order based on the graph
      
    } catch (error) {
      console.error('Failed to execute workflow:', error);
    }
  },
  
  stopExecution: () => {
    const { currentExecution } = get();
    if (currentExecution) {
      const updatedExecution = {
        ...currentExecution,
        status: 'cancelled' as const,
        completedAt: new Date(),
      };
      set({ 
        currentExecution: updatedExecution,
        isExecuting: false,
      });
      get().addExecutionToHistory(updatedExecution);
    }
  },
  
  updateNodeExecution: (nodeId, execution) => {
    const { currentExecution } = get();
    if (!currentExecution) return;
    
    const updatedNodes = currentExecution.nodes.map(node =>
      node.nodeId === nodeId ? { ...node, ...execution } : node
    );
    
    set({
      currentExecution: {
        ...currentExecution,
        nodes: updatedNodes,
      },
    });
    
    // Update visual node status
    get().updateNodeData(nodeId, { status: execution.status });
  },
  
  // History management
  addExecutionToHistory: (execution) => {
    const { executionHistory } = get();
    set({
      executionHistory: [execution, ...executionHistory.slice(0, 49)], // Keep last 50 executions
    });
  },
  
  clearHistory: () => set({ executionHistory: [] }),
  
  // Reset
  reset: () => set({
    nodes: [],
    edges: [],
    selectedNodes: [],
    selectedEdges: [],
    workflowId: null,
    workflowName: 'Untitled Workflow',
    workflowDescription: '',
    isExecuting: false,
    currentExecution: null,
    executionHistory: [],
  }),
}));