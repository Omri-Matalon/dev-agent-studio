'use client';

import React, { useCallback, useEffect } from 'react';
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  Panel,
  ReactFlowProvider,
  useNodesState,
  useEdgesState,
} from 'reactflow';
import 'reactflow/dist/style.css';

import { useWorkflowStore } from '@/store/workflow';
import { AgentNode } from './nodes/AgentNode';
import { TriggerNode } from './nodes/TriggerNode';
import { ConditionNode } from './nodes/ConditionNode';
import { WorkflowToolbar } from './WorkflowToolbar';
import { NodePanel } from './NodePanel';
import { ExecutionPanel } from './ExecutionPanel';

const nodeTypes = {
  agent: AgentNode,
  trigger: TriggerNode,
  condition: ConditionNode,
};

const WorkflowEditorContent = () => {
  const {
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
    onConnect,
    currentExecution,
    isExecuting,
  } = useWorkflowStore();

  const [showNodePanel, setShowNodePanel] = React.useState(true);
  const [showExecutionPanel, setShowExecutionPanel] = React.useState(false);

  useEffect(() => {
    if (isExecuting || currentExecution) {
      setShowExecutionPanel(true);
    }
  }, [isExecuting, currentExecution]);

  const onNodeClick = useCallback((event: React.MouseEvent, node: any) => {
    console.log('Node clicked:', node);
  }, []);

  return (
    <div className="h-full w-full flex">
      {showNodePanel && (
        <div className="w-80 border-r bg-background">
          <NodePanel onClose={() => setShowNodePanel(false)} />
        </div>
      )}
      
      <div className="flex-1 relative">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeClick={onNodeClick}
          nodeTypes={nodeTypes}
          className="bg-background"
          defaultViewport={{ x: 0, y: 0, zoom: 1 }}
          minZoom={0.2}
          maxZoom={2}
          attributionPosition="bottom-left"
        >
          <Background />
          <Controls />
          <MiniMap 
            nodeStrokeColor="#374151"
            nodeColor="#f3f4f6"
            nodeBorderRadius={8}
            maskColor="rgb(0, 0, 0, 0.1)"
            position="bottom-right"
          />
          
          <Panel position="top-center">
            <WorkflowToolbar 
              onToggleNodePanel={() => setShowNodePanel(!showNodePanel)}
              onToggleExecutionPanel={() => setShowExecutionPanel(!showExecutionPanel)}
              showNodePanel={showNodePanel}
              showExecutionPanel={showExecutionPanel}
            />
          </Panel>
        </ReactFlow>
      </div>

      {showExecutionPanel && (
        <div className="w-96 border-l bg-background">
          <ExecutionPanel onClose={() => setShowExecutionPanel(false)} />
        </div>
      )}
    </div>
  );
};

export const WorkflowEditor: React.FC = () => {
  return (
    <ReactFlowProvider>
      <div className="h-screen w-full">
        <WorkflowEditorContent />
      </div>
    </ReactFlowProvider>
  );
};