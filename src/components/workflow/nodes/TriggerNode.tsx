'use client';

import React from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { Zap, Clock, Webhook, User, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { WorkflowNode } from '@/types';
import { cn } from '@/lib/utils';

const triggerTypes = {
  manual: {
    icon: <User className="h-4 w-4" />,
    label: 'Manual',
    color: 'bg-blue-50 border-blue-200',
    iconColor: 'text-blue-600',
  },
  scheduled: {
    icon: <Clock className="h-4 w-4" />,
    label: 'Scheduled',
    color: 'bg-green-50 border-green-200',
    iconColor: 'text-green-600',
  },
  webhook: {
    icon: <Webhook className="h-4 w-4" />,
    label: 'Webhook',
    color: 'bg-purple-50 border-purple-200',
    iconColor: 'text-purple-600',
  },
  event: {
    icon: <Zap className="h-4 w-4" />,
    label: 'Event',
    color: 'bg-orange-50 border-orange-200',
    iconColor: 'text-orange-600',
  },
};

export const TriggerNode: React.FC<NodeProps<WorkflowNode['data']>> = ({
  id,
  data,
  selected,
}) => {
  const triggerType = (data.inputs?.triggerType as keyof typeof triggerTypes) || 'manual';
  const config = triggerTypes[triggerType];

  const handleConfigClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    console.log('Configure trigger:', id);
  };

  return (
    <div
      className={cn(
        "min-w-[180px] rounded-lg border-2 shadow-sm transition-all duration-200",
        config.color,
        selected && "ring-2 ring-blue-400 ring-offset-2",
        "hover:shadow-md"
      )}
    >
      {/* Node Header */}
      <div className="p-3">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <div className={cn("p-1 rounded", config.iconColor)}>
              {config.icon}
            </div>
            <div>
              <div className="font-medium text-sm text-gray-800">
                {config.label} Trigger
              </div>
              <div className="text-xs text-gray-500">Workflow Start</div>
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

        {/* Trigger Configuration */}
        <div className="space-y-2">
          {triggerType === 'scheduled' && data.inputs?.schedule && (
            <div className="text-xs">
              <span className="text-gray-500">Schedule:</span>{' '}
              <span className="font-mono bg-gray-100 px-1 rounded">
                {data.inputs.schedule}
              </span>
            </div>
          )}
          
          {triggerType === 'webhook' && data.inputs?.webhookUrl && (
            <div className="text-xs">
              <span className="text-gray-500">Endpoint:</span>{' '}
              <span className="font-mono bg-gray-100 px-1 rounded text-xs">
                {String(data.inputs.webhookUrl).slice(0, 30)}...
              </span>
            </div>
          )}

          {triggerType === 'event' && data.inputs?.eventType && (
            <div className="text-xs">
              <span className="text-gray-500">Event:</span>{' '}
              <span className="font-medium">{data.inputs.eventType}</span>
            </div>
          )}

          {triggerType === 'manual' && (
            <div className="text-xs text-gray-500">
              Click "Execute" to run this workflow
            </div>
          )}
        </div>
      </div>

      {/* Output Handle */}
      <Handle
        type="source"
        position={Position.Bottom}
        className="w-3 h-3 border-2 border-white bg-green-500"
      />
    </div>
  );
};