import { create } from 'zustand'
import { subscribeWithSelector } from 'zustand/middleware'
import { 
  Workflow, 
  WorkflowNode, 
  WorkflowEdge, 
  ViewportState, 
  SelectionState,
  WorkflowExecution
} from '@/types'
import { generateId } from '@/lib/utils'

interface WorkflowStore {
  // Current workflow state
  currentWorkflow: Workflow | null
  workflows: Workflow[]
  
  // Canvas state
  nodes: WorkflowNode[]
  edges: WorkflowEdge[]
  viewport: ViewportState
  selection: SelectionState
  
  // Execution state
  executions: WorkflowExecution[]
  currentExecution: WorkflowExecution | null
  
  // Actions
  setCurrentWorkflow: (workflow: Workflow | null) => void
  createWorkflow: (name: string, description: string) => Workflow
  updateWorkflow: (id: string, updates: Partial<Workflow>) => void
  deleteWorkflow: (id: string) => void
  
  // Node actions
  addNode: (node: Omit<WorkflowNode, 'id'>) => void
  updateNode: (id: string, updates: Partial<WorkflowNode>) => void
  deleteNode: (id: string) => void
  
  // Edge actions
  addEdge: (edge: Omit<WorkflowEdge, 'id'>) => void
  updateEdge: (id: string, updates: Partial<WorkflowEdge>) => void
  deleteEdge: (id: string) => void
  
  // Canvas actions
  setViewport: (viewport: ViewportState) => void
  setSelection: (selection: SelectionState) => void
  
  // Execution actions
  startExecution: (workflowId: string) => Promise<WorkflowExecution>
  stopExecution: (executionId: string) => void
  getExecutions: (workflowId: string) => WorkflowExecution[]
}

export const useWorkflowStore = create<WorkflowStore>()(
  subscribeWithSelector((set, get) => ({
    // Initial state
    currentWorkflow: null,
    workflows: [],
    nodes: [],
    edges: [],
    viewport: { x: 0, y: 0, zoom: 1 },
    selection: { nodes: [], edges: [] },
    executions: [],
    currentExecution: null,
    
    // Workflow actions
    setCurrentWorkflow: (workflow) => {
      set({ 
        currentWorkflow: workflow,
        nodes: workflow?.nodes || [],
        edges: workflow?.edges || []
      })
    },
    
    createWorkflow: (name, description) => {
      const workflow: Workflow = {
        id: generateId(),
        name,
        description,
        nodes: [],
        edges: [],
        status: 'draft',
        createdBy: 'current-user', // TODO: Get from auth
        sprintPhase: 'discovery',
        estimatedDuration: 0,
        createdAt: new Date(),
        updatedAt: new Date()
      }
      
      set(state => ({
        workflows: [...state.workflows, workflow],
        currentWorkflow: workflow
      }))
      
      return workflow
    },
    
    updateWorkflow: (id, updates) => {
      set(state => ({
        workflows: state.workflows.map(w => 
          w.id === id ? { ...w, ...updates, updatedAt: new Date() } : w
        ),
        currentWorkflow: state.currentWorkflow?.id === id 
          ? { ...state.currentWorkflow, ...updates, updatedAt: new Date() }
          : state.currentWorkflow
      }))
    },
    
    deleteWorkflow: (id) => {
      set(state => ({
        workflows: state.workflows.filter(w => w.id !== id),
        currentWorkflow: state.currentWorkflow?.id === id ? null : state.currentWorkflow
      }))
    },
    
    // Node actions
    addNode: (node) => {
      const newNode: WorkflowNode = { ...node, id: generateId() }
      set(state => {
        const newNodes = [...state.nodes, newNode]
        
        // Update current workflow if exists
        if (state.currentWorkflow) {
          const updatedWorkflow = { 
            ...state.currentWorkflow, 
            nodes: newNodes,
            updatedAt: new Date()
          }
          
          return {
            nodes: newNodes,
            currentWorkflow: updatedWorkflow,
            workflows: state.workflows.map(w => 
              w.id === updatedWorkflow.id ? updatedWorkflow : w
            )
          }
        }
        
        return { nodes: newNodes }
      })
    },
    
    updateNode: (id, updates) => {
      set(state => {
        const newNodes = state.nodes.map(node => 
          node.id === id ? { ...node, ...updates } : node
        )
        
        // Update current workflow if exists
        if (state.currentWorkflow) {
          const updatedWorkflow = { 
            ...state.currentWorkflow, 
            nodes: newNodes,
            updatedAt: new Date()
          }
          
          return {
            nodes: newNodes,
            currentWorkflow: updatedWorkflow,
            workflows: state.workflows.map(w => 
              w.id === updatedWorkflow.id ? updatedWorkflow : w
            )
          }
        }
        
        return { nodes: newNodes }
      })
    },
    
    deleteNode: (id) => {
      set(state => {
        const newNodes = state.nodes.filter(node => node.id !== id)
        const newEdges = state.edges.filter(edge => 
          edge.source !== id && edge.target !== id
        )
        
        // Update current workflow if exists
        if (state.currentWorkflow) {
          const updatedWorkflow = { 
            ...state.currentWorkflow, 
            nodes: newNodes,
            edges: newEdges,
            updatedAt: new Date()
          }
          
          return {
            nodes: newNodes,
            edges: newEdges,
            currentWorkflow: updatedWorkflow,
            workflows: state.workflows.map(w => 
              w.id === updatedWorkflow.id ? updatedWorkflow : w
            )
          }
        }
        
        return { nodes: newNodes, edges: newEdges }
      })
    },
    
    // Edge actions
    addEdge: (edge) => {
      const newEdge: WorkflowEdge = { ...edge, id: generateId() }
      set(state => {
        const newEdges = [...state.edges, newEdge]
        
        // Update current workflow if exists
        if (state.currentWorkflow) {
          const updatedWorkflow = { 
            ...state.currentWorkflow, 
            edges: newEdges,
            updatedAt: new Date()
          }
          
          return {
            edges: newEdges,
            currentWorkflow: updatedWorkflow,
            workflows: state.workflows.map(w => 
              w.id === updatedWorkflow.id ? updatedWorkflow : w
            )
          }
        }
        
        return { edges: newEdges }
      })
    },
    
    updateEdge: (id, updates) => {
      set(state => {
        const newEdges = state.edges.map(edge => 
          edge.id === id ? { ...edge, ...updates } : edge
        )
        
        // Update current workflow if exists
        if (state.currentWorkflow) {
          const updatedWorkflow = { 
            ...state.currentWorkflow, 
            edges: newEdges,
            updatedAt: new Date()
          }
          
          return {
            edges: newEdges,
            currentWorkflow: updatedWorkflow,
            workflows: state.workflows.map(w => 
              w.id === updatedWorkflow.id ? updatedWorkflow : w
            )
          }
        }
        
        return { edges: newEdges }
      })
    },
    
    deleteEdge: (id) => {
      set(state => {
        const newEdges = state.edges.filter(edge => edge.id !== id)
        
        // Update current workflow if exists
        if (state.currentWorkflow) {
          const updatedWorkflow = { 
            ...state.currentWorkflow, 
            edges: newEdges,
            updatedAt: new Date()
          }
          
          return {
            edges: newEdges,
            currentWorkflow: updatedWorkflow,
            workflows: state.workflows.map(w => 
              w.id === updatedWorkflow.id ? updatedWorkflow : w
            )
          }
        }
        
        return { edges: newEdges }
      })
    },
    
    // Canvas actions
    setViewport: (viewport) => set({ viewport }),
    setSelection: (selection) => set({ selection }),
    
    // Execution actions
    startExecution: async (workflowId) => {
      const workflow = get().workflows.find(w => w.id === workflowId)
      if (!workflow) throw new Error('Workflow not found')
      
      const execution: WorkflowExecution = {
        id: generateId(),
        workflowId,
        status: 'running',
        startedAt: new Date(),
        logs: [],
        metrics: {
          totalDuration: 0,
          nodeExecutions: {},
          agentUtilization: {},
          errorCount: 0,
          successRate: 0
        }
      }
      
      set(state => ({
        executions: [...state.executions, execution],
        currentExecution: execution
      }))
      
      // TODO: Start actual execution
      
      return execution
    },
    
    stopExecution: (executionId) => {
      set(state => ({
        executions: state.executions.map(exec => 
          exec.id === executionId 
            ? { ...exec, status: 'cancelled', completedAt: new Date() }
            : exec
        ),
        currentExecution: state.currentExecution?.id === executionId 
          ? null 
          : state.currentExecution
      }))
    },
    
    getExecutions: (workflowId) => {
      return get().executions.filter(exec => exec.workflowId === workflowId)
    }
  }))
)