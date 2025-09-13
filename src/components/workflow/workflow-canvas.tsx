'use client'

import React, { useCallback, useEffect, useRef } from 'react'
import ReactFlow, {
  Node,
  Edge,
  addEdge,
  useNodesState,
  useEdgesState,
  useReactFlow,
  ReactFlowProvider,
  Controls,
  MiniMap,
  Background,
  BackgroundVariant,
  Connection,
  NodeTypes,
  EdgeTypes,
  OnNodesChange,
  OnEdgesChange,
  OnConnect,
} from 'reactflow'
import 'reactflow/dist/style.css'

import { useWorkflowStore } from '@/lib/store/workflow-store'
import { WorkflowNode as CustomWorkflowNode, WorkflowEdge } from '@/types'
import { AgentNode } from './nodes/agent-node'
import { TriggerNode } from './nodes/trigger-node'
import { ConditionNode } from './nodes/condition-node'
import { IntegrationNode } from './nodes/integration-node'
import { NotificationNode } from './nodes/notification-node'
import { HumanApprovalNode } from './nodes/human-approval-node'

const nodeTypes: NodeTypes = {
  agent: AgentNode,
  trigger: TriggerNode,
  condition: ConditionNode,
  integration: IntegrationNode,
  notification: NotificationNode,
  'human-approval': HumanApprovalNode,
}

interface WorkflowCanvasProps {
  className?: string
}

function WorkflowCanvasComponent({ className }: WorkflowCanvasProps) {
  const { 
    nodes: storeNodes, 
    edges: storeEdges, 
    viewport, 
    selection,
    updateNode,
    addEdge: addStoreEdge,
    deleteNode,
    deleteEdge,
    setViewport,
    setSelection
  } = useWorkflowStore()
  
  // Convert store nodes/edges to ReactFlow format
  const [nodes, setNodes, onNodesChange] = useNodesState(
    storeNodes.map(node => ({
      id: node.id,
      type: node.type,
      position: node.position,
      data: node.data,
      selected: selection.nodes.includes(node.id)
    }))
  )
  
  const [edges, setEdges, onEdgesChange] = useEdgesState(
    storeEdges.map(edge => ({
      id: edge.id,
      source: edge.source,
      target: edge.target,
      type: edge.type,
      data: edge.data,
      selected: selection.edges.includes(edge.id)
    }))
  )
  
  const { setViewport: setReactFlowViewport, getViewport } = useReactFlow()
  
  // Sync store state with ReactFlow state
  useEffect(() => {
    setNodes(storeNodes.map(node => ({
      id: node.id,
      type: node.type,
      position: node.position,
      data: node.data,
      selected: selection.nodes.includes(node.id)
    })))
  }, [storeNodes, selection.nodes, setNodes])
  
  useEffect(() => {
    setEdges(storeEdges.map(edge => ({
      id: edge.id,
      source: edge.source,
      target: edge.target,
      type: edge.type,
      data: edge.data,
      selected: selection.edges.includes(edge.id)
    })))
  }, [storeEdges, selection.edges, setEdges])
  
  // Sync viewport
  useEffect(() => {
    setReactFlowViewport(viewport)
  }, [viewport, setReactFlowViewport])
  
  const onConnect: OnConnect = useCallback((params: Connection) => {
    if (!params.source || !params.target) return
    
    addStoreEdge({
      source: params.source,
      target: params.target,
      type: 'default'
    })
  }, [addStoreEdge])
  
  const handleNodesChange: OnNodesChange = useCallback((changes) => {
    onNodesChange(changes)
    
    // Update store for position changes
    changes.forEach(change => {
      if (change.type === 'position' && change.position) {
        updateNode(change.id, { position: change.position })
      }
    })
  }, [onNodesChange, updateNode])
  
  const handleEdgesChange: OnEdgesChange = useCallback((changes) => {
    onEdgesChange(changes)
  }, [onEdgesChange])
  
  const onSelectionChange = useCallback(({ nodes: selectedNodes, edges: selectedEdges }: { nodes: Node[], edges: Edge[] }) => {
    setSelection({
      nodes: selectedNodes.map(n => n.id),
      edges: selectedEdges.map(e => e.id)
    })
  }, [setSelection])
  
  const onViewportChange = useCallback(() => {
    const viewport = getViewport()
    setViewport(viewport)
  }, [getViewport, setViewport])
  
  const onNodeDelete = useCallback((nodesToDelete: Node[]) => {
    nodesToDelete.forEach(node => deleteNode(node.id))
  }, [deleteNode])
  
  const onEdgeDelete = useCallback((edgesToDelete: Edge[]) => {
    edgesToDelete.forEach(edge => deleteEdge(edge.id))
  }, [deleteEdge])
  
  return (
    <div className={`h-full w-full ${className}`}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={handleNodesChange}
        onEdgesChange={handleEdgesChange}
        onConnect={onConnect}
        onSelectionChange={onSelectionChange}
        onViewportChange={onViewportChange}
        onNodesDelete={onNodeDelete}
        onEdgesDelete={onEdgeDelete}
        nodeTypes={nodeTypes}
        fitView
        attributionPosition="bottom-right"
        className="bg-background"
      >
        <Controls position="top-left" />
        <MiniMap
          position="top-right"
          nodeColor={(node) => {
            switch (node.type) {
              case 'agent': return '#3b82f6'
              case 'trigger': return '#10b981'
              case 'condition': return '#f59e0b'
              case 'integration': return '#8b5cf6'
              case 'notification': return '#ef4444'
              case 'human-approval': return '#ec4899'
              default: return '#6b7280'
            }
          }}
          maskColor="rgba(0, 0, 0, 0.1)"
        />
        <Background 
          variant={BackgroundVariant.Dots} 
          gap={20} 
          size={1}
          color="#e2e8f0"
        />
      </ReactFlow>
    </div>
  )
}

export function WorkflowCanvas({ className }: WorkflowCanvasProps) {
  return (
    <ReactFlowProvider>
      <WorkflowCanvasComponent className={className} />
    </ReactFlowProvider>
  )
}