'use client';

import React from 'react';
import { X, Play, Clock, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useWorkflowStore } from '@/store/workflow';
import { formatDuration, formatRelativeTime } from '@/lib/utils';
import { cn } from '@/lib/utils';

interface ExecutionPanelProps {
  onClose: () => void;
}

const statusIcons = {
  pending: <Clock className="h-4 w-4 text-gray-400" />,
  running: <Loader2 className="h-4 w-4 text-blue-500 animate-spin" />,
  completed: <CheckCircle className="h-4 w-4 text-green-500" />,
  failed: <AlertCircle className="h-4 w-4 text-red-500" />,
  cancelled: <X className="h-4 w-4 text-orange-500" />,
  skipped: <Clock className="h-4 w-4 text-gray-300" />,
};

const statusColors = {
  pending: 'bg-gray-100 text-gray-600',
  running: 'bg-blue-100 text-blue-600',
  completed: 'bg-green-100 text-green-600',
  failed: 'bg-red-100 text-red-600',
  cancelled: 'bg-orange-100 text-orange-600',
  skipped: 'bg-gray-50 text-gray-400',
};

export const ExecutionPanel: React.FC<ExecutionPanelProps> = ({ onClose }) => {
  const {
    currentExecution,
    executionHistory,
    isExecuting,
    nodes,
  } = useWorkflowStore();

  const getNodeName = (nodeId: string) => {
    const node = nodes.find(n => n.id === nodeId);
    return node?.data?.label || nodeId;
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold">Execution Monitor</h2>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>
        
        {currentExecution && (
          <div className="flex items-center gap-2">
            {statusIcons[currentExecution.status]}
            <span className={cn(
              "px-2 py-1 rounded text-sm font-medium",
              statusColors[currentExecution.status]
            )}>
              {currentExecution.status.charAt(0).toUpperCase() + currentExecution.status.slice(1)}
            </span>
            {currentExecution.duration && (
              <span className="text-sm text-gray-500">
                {formatDuration(currentExecution.duration)}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Current Execution */}
      {currentExecution ? (
        <div className="flex-1 overflow-y-auto p-4">
          <div className="space-y-4">
            {/* Execution Info */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Current Execution</CardTitle>
                <CardDescription className="text-xs">
                  Started {formatRelativeTime(currentExecution.startedAt)}
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500">Status:</span>
                    <div className="flex items-center gap-1 mt-1">
                      {statusIcons[currentExecution.status]}
                      <span className={cn(
                        "px-2 py-1 rounded text-xs font-medium",
                        statusColors[currentExecution.status]
                      )}>
                        {currentExecution.status}
                      </span>
                    </div>
                  </div>
                  <div>
                    <span className="text-gray-500">Duration:</span>
                    <div className="mt-1">
                      {currentExecution.duration ? (
                        formatDuration(currentExecution.duration)
                      ) : isExecuting ? (
                        <span className="text-blue-600">Running...</span>
                      ) : (
                        '-'
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Node Executions */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Node Progress</CardTitle>
                <CardDescription className="text-xs">
                  {currentExecution.nodes.length} nodes in workflow
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="space-y-2">
                  {currentExecution.nodes.map((nodeExecution) => (
                    <div
                      key={nodeExecution.id}
                      className="flex items-center justify-between p-2 bg-gray-50 rounded"
                    >
                      <div className="flex items-center gap-2 flex-1">
                        {statusIcons[nodeExecution.status]}
                        <span className="text-sm font-medium">
                          {getNodeName(nodeExecution.nodeId)}
                        </span>
                        {nodeExecution.duration && (
                          <span className="text-xs text-gray-500">
                            ({formatDuration(nodeExecution.duration)})
                          </span>
                        )}
                      </div>
                      <span className={cn(
                        "px-2 py-1 rounded text-xs font-medium",
                        statusColors[nodeExecution.status]
                      )}>
                        {nodeExecution.status}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Logs */}
            {currentExecution.logs && currentExecution.logs.length > 0 && (
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Execution Logs</CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="space-y-1 max-h-64 overflow-y-auto">
                    {currentExecution.logs.map((log, index) => (
                      <div
                        key={index}
                        className={cn(
                          "p-2 rounded text-xs font-mono",
                          log.level === 'error' && "bg-red-50 text-red-700",
                          log.level === 'warn' && "bg-yellow-50 text-yellow-700",
                          log.level === 'info' && "bg-blue-50 text-blue-700",
                          log.level === 'debug' && "bg-gray-50 text-gray-600"
                        )}
                      >
                        <div className="flex items-start gap-2">
                          <span className="text-gray-400">
                            {formatRelativeTime(log.timestamp)}
                          </span>
                          <span className="flex-1">{log.message}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="text-center">
            <Play className="h-12 w-12 mx-auto mb-3 text-gray-300" />
            <p className="text-sm text-gray-600 mb-1">No active execution</p>
            <p className="text-xs text-gray-400">
              Run a workflow to see execution details here
            </p>
          </div>
        </div>
      )}

      {/* Execution History */}
      {executionHistory.length > 0 && (
        <div className="border-t">
          <div className="p-4">
            <h3 className="text-sm font-semibold mb-3">Recent Executions</h3>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {executionHistory.slice(0, 10).map((execution) => (
                <div
                  key={execution.id}
                  className="flex items-center justify-between p-2 bg-gray-50 rounded cursor-pointer hover:bg-gray-100"
                >
                  <div className="flex items-center gap-2">
                    {statusIcons[execution.status]}
                    <span className="text-xs">
                      {formatRelativeTime(execution.startedAt)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {execution.duration && (
                      <span className="text-xs text-gray-500">
                        {formatDuration(execution.duration)}
                      </span>
                    )}
                    <span className={cn(
                      "px-2 py-1 rounded text-xs",
                      statusColors[execution.status]
                    )}>
                      {execution.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};