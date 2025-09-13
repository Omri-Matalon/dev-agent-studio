'use client';

import React from 'react';
import { 
  Play, 
  Square, 
  Save, 
  Download, 
  Upload, 
  Settings, 
  Sidebar,
  Activity,
  Zap,
  Eye,
  EyeOff
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { useWorkflowStore } from '@/store/workflow';
import { cn } from '@/lib/utils';

interface WorkflowToolbarProps {
  onToggleNodePanel: () => void;
  onToggleExecutionPanel: () => void;
  showNodePanel: boolean;
  showExecutionPanel: boolean;
}

export const WorkflowToolbar: React.FC<WorkflowToolbarProps> = ({
  onToggleNodePanel,
  onToggleExecutionPanel,
  showNodePanel,
  showExecutionPanel,
}) => {
  const {
    workflowName,
    isExecuting,
    executeWorkflow,
    stopExecution,
    saveWorkflow,
  } = useWorkflowStore();

  const handleExecute = () => {
    if (isExecuting) {
      stopExecution();
    } else {
      executeWorkflow();
    }
  };

  const handleSave = () => {
    saveWorkflow();
  };

  return (
    <div className="flex items-center gap-2 p-4 bg-white rounded-lg shadow-lg border">
      {/* Workflow Title */}
      <div className="flex items-center gap-2 mr-4">
        <Zap className="h-5 w-5 text-blue-600" />
        <span className="font-semibold text-gray-900">{workflowName}</span>
      </div>

      {/* Main Actions */}
      <div className="flex items-center gap-1 mr-4">
        <Button
          onClick={handleExecute}
          size="sm"
          variant={isExecuting ? "destructive" : "default"}
          className={cn(
            "flex items-center gap-2",
            isExecuting && "animate-pulse"
          )}
        >
          {isExecuting ? (
            <>
              <Square className="h-4 w-4" />
              Stop
            </>
          ) : (
            <>
              <Play className="h-4 w-4" />
              Execute
            </>
          )}
        </Button>

        <Button
          onClick={handleSave}
          size="sm"
          variant="outline"
          className="flex items-center gap-2"
        >
          <Save className="h-4 w-4" />
          Save
        </Button>
      </div>

      {/* Panel Toggles */}
      <div className="flex items-center gap-1 mr-4">
        <Button
          onClick={onToggleNodePanel}
          size="sm"
          variant={showNodePanel ? "default" : "outline"}
          className="flex items-center gap-2"
        >
          <Sidebar className="h-4 w-4" />
          Agents
        </Button>

        <Button
          onClick={onToggleExecutionPanel}
          size="sm"
          variant={showExecutionPanel ? "default" : "outline"}
          className="flex items-center gap-2"
        >
          <Activity className="h-4 w-4" />
          Execution
        </Button>
      </div>

      {/* Additional Actions */}
      <div className="flex items-center gap-1">
        <Button
          size="sm"
          variant="ghost"
          className="flex items-center gap-2"
        >
          <Download className="h-4 w-4" />
          Export
        </Button>

        <Button
          size="sm"
          variant="ghost"
          className="flex items-center gap-2"
        >
          <Upload className="h-4 w-4" />
          Import
        </Button>

        <Button
          size="sm"
          variant="ghost"
          className="flex items-center gap-2"
        >
          <Settings className="h-4 w-4" />
          Settings
        </Button>
      </div>

      {/* Execution Status */}
      {isExecuting && (
        <div className="flex items-center gap-2 ml-4 px-3 py-1 bg-blue-50 rounded-md">
          <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
          <span className="text-sm text-blue-700">Executing workflow...</span>
        </div>
      )}
    </div>
  );
};