'use client';

import React from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { GitBranch, Settings, Code } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { WorkflowNode } from '@/types';
import { cn } from '@/lib/utils';

export const ConditionNode: React.FC<NodeProps<WorkflowNode['data']>> = ({
  id,
  data,
  selected,
}) => {
  const handleConfigClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    console.log('Configure condition:', id);
  };

  const condition = data.inputs?.condition || 'true';

  return (
    <div
      className={cn(
        "min-w-[160px] rounded-lg border-2 border-yellow-200 bg-yellow-50 shadow-sm transition-all duration-200",
        selected && "ring-2 ring-blue-400 ring-offset-2",
        "hover:shadow-md"
      )}
    >
      {/* Input Handle */}
      <Handle
        type="target"
        position={Position.Top}
        className="w-3 h-3 border-2 border-white bg-yellow-500"
      />

      {/* Node Header */}
      <div className="p-3">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <div className="p-1 rounded text-yellow-600">
              <GitBranch className="h-4 w-4" />
            </div>
            <div>
              <div className="font-medium text-sm text-gray-800">
                Condition
              </div>
              <div className="text-xs text-gray-500">Decision Point</div>
            </div>
          </div>
          
          <Button
            variant="ghost"
            size="sm"
            className="h-6 w-6 p-0 opacity-70 hover:opacity-100"
            onClick={handleConfigClick}
          >
            <Settings className="h-3 w-3" />
          </Button>
        </div>

        {/* Condition Expression */}
        <div className="space-y-2">
          <div className="text-xs">
            <span className="text-gray-500">Expression:</span>
          </div>
          <div className="bg-gray-100 rounded p-2 font-mono text-xs">
            <Code className="h-3 w-3 inline mr-1" />
            {condition}
          </div>
        </div>

        {/* Help Text */}
        <div className="text-xs text-gray-500 mt-2">
          Routes flow based on condition result
        </div>
      </div>

      {/* Output Handles */}
      <Handle
        type="source"
        position={Position.Bottom}
        id="true"
        style={{ left: '25%' }}
        className="w-3 h-3 border-2 border-white bg-green-500"
      />
      <Handle
        type="source"
        position={Position.Bottom}
        id="false"
        style={{ left: '75%' }}
        className="w-3 h-3 border-2 border-white bg-red-500"
      />

      {/* Output Labels */}
      <div className="flex justify-between px-2 pb-1">
        <span className="text-xs text-green-600 font-medium">True</span>
        <span className="text-xs text-red-600 font-medium">False</span>
      </div>
    </div>
  );
};