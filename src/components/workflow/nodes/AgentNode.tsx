'use client';

import React from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { Settings, Play, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAgentsStore } from '@/store/agents';
import { WorkflowNode } from '@/types';
import { cn } from '@/lib/utils';

const statusConfig = {
  idle: {
    color: 'border-gray-300 bg-white',
    icon: null,
    textColor: 'text-gray-700',
  },
  running: {
    color: 'border-blue-500 bg-blue-50',
    icon: <Loader2 className="h-4 w-4 text-blue-500 animate-spin" />,
    textColor: 'text-blue-700',
  },
  completed: {
    color: 'border-green-500 bg-green-50',
    icon: <CheckCircle className="h-4 w-4 text-green-500" />,
    textColor: 'text-green-700',
  },
  error: {
    color: 'border-red-500 bg-red-50',
    icon: <AlertCircle className="h-4 w-4 text-red-500" />,
    textColor: 'text-red-700',
  },
};

export const AgentNode: React.FC<NodeProps<WorkflowNode['data']>> = ({
  id,
  data,
  selected,
}) => {
  const { agents } = useAgentsStore();
  const agent = agents.find(a => a.id === data.agentId);
  
  const status = data.status || 'idle';
  const config = statusConfig[status];

  const handleConfigClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    // TODO: Open configuration panel
    console.log('Configure node:', id);
  };

  const handleRunClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    // TODO: Run single node
    console.log('Run node:', id);
  };

  return (
    <div
      className={cn(
        "min-w-[200px] rounded-lg border-2 shadow-sm transition-all duration-200",
        config.color,
        selected && "ring-2 ring-blue-400 ring-offset-2",
        "hover:shadow-md"
      )}
    >
      {/* Input Handle */}
      <Handle
        type="target"
        position={Position.Top}
        className="w-3 h-3 border-2 border-white bg-gray-400"
      />

      {/* Node Header */}
      <div className="p-3 pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {agent && <span className="text-xl">{agent.icon}</span>}
            <div>
              <div className={cn("font-medium text-sm", config.textColor)}>
                {data.label}
              </div>
              {agent && (
                <div className="text-xs text-gray-500">{agent.type}</div>
              )}
            </div>
          </div>
          
          <div className="flex items-center gap-1">
            {config.icon}
            <div className="flex gap-1">
              <Button
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0 opacity-70 hover:opacity-100"
                onClick={handleRunClick}
              >
                <Play className="h-3 w-3" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0 opacity-70 hover:opacity-100"
                onClick={handleConfigClick}
              >
                <Settings className="h-3 w-3" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Node Content */}
      <div className="px-3 pb-3">
        {/* Status Information */}
        {status !== 'idle' && (
          <div className="mb-2">
            <div className={cn("text-xs font-medium", config.textColor)}>
              Status: {status.charAt(0).toUpperCase() + status.slice(1)}
            </div>
            {data.executionTime && (
              <div className="text-xs text-gray-500">
                Duration: {data.executionTime}ms
              </div>
            )}
          </div>
        )}

        {/* Agent Description */}
        {agent && (
          <div className="text-xs text-gray-600 mb-2">
            {agent.description}
          </div>
        )}

        {/* Inputs Preview */}
        {Object.keys(data.inputs || {}).length > 0 && (
          <div className="text-xs">
            <div className="text-gray-500 mb-1">Inputs:</div>
            <div className="space-y-1">
              {Object.entries(data.inputs).slice(0, 2).map(([key, value]) => (
                <div key={key} className="bg-gray-100 rounded px-2 py-1">
                  <span className="font-medium">{key}:</span>{' '}
                  <span className="text-gray-600">
                    {typeof value === 'string' ? value.slice(0, 20) + '...' : String(value)}
                  </span>
                </div>
              ))}
              {Object.keys(data.inputs).length > 2 && (
                <div className="text-gray-400 text-center">
                  +{Object.keys(data.inputs).length - 2} more
                </div>
              )}
            </div>
          </div>
        )}

        {/* Error Display */}
        {data.error && (
          <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-xs">
            <div className="font-medium text-red-700">Error:</div>
            <div className="text-red-600 mt-1">{data.error}</div>
          </div>
        )}

        {/* Logs Preview */}
        {data.logs && data.logs.length > 0 && (
          <div className="mt-2">
            <div className="text-xs text-gray-500 mb-1">Latest logs:</div>
            <div className="space-y-1 max-h-20 overflow-y-auto">
              {data.logs.slice(-3).map((log, index) => (
                <div
                  key={index}
                  className="text-xs bg-gray-50 rounded px-2 py-1 font-mono"
                >
                  {log}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Output Handle */}
      <Handle
        type="source"
        position={Position.Bottom}
        className="w-3 h-3 border-2 border-white bg-gray-400"
      />
    </div>
  );
};