'use client'

import React from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Play, 
  Pause, 
  Save, 
  Share, 
  Users,
  Settings,
  Bell,
  User,
  Menu
} from 'lucide-react'
import { useWorkflowStore } from '@/lib/store/workflow-store'
import { cn } from '@/lib/utils'

interface HeaderProps {
  title?: string
  subtitle?: string
  actions?: React.ReactNode
  className?: string
}

export function Header({ title, subtitle, actions, className }: HeaderProps) {
  const { currentWorkflow, currentExecution, startExecution } = useWorkflowStore()
  
  const handleRunWorkflow = async () => {
    if (currentWorkflow && !currentExecution) {
      await startExecution(currentWorkflow.id)
    }
  }

  return (
    <header className={cn(
      "flex items-center justify-between px-6 py-4 bg-background border-b border-border",
      className
    )}>
      <div className="flex items-center gap-4">
        {/* Mobile menu button */}
        <Button variant="ghost" size="icon" className="lg:hidden">
          <Menu className="w-5 h-5" />
        </Button>
        
        <div>
          <h1 className="text-xl font-semibold text-foreground">
            {title || (currentWorkflow?.name || 'Dev Agent Studio')}
          </h1>
          {subtitle && (
            <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>
          )}
          {currentWorkflow && !subtitle && (
            <div className="flex items-center gap-2 mt-1">
              <Badge 
                variant={currentWorkflow.status === 'active' ? 'default' : 'secondary'}
                className="text-xs"
              >
                {currentWorkflow.status}
              </Badge>
              <span className="text-xs text-muted-foreground">•</span>\n              <span className="text-xs text-muted-foreground">\n                {currentWorkflow.sprintPhase}\n              </span>\n            </div>\n          )}\n        </div>\n      </div>\n\n      <div className=\"flex items-center gap-2\">\n        {/* Workflow Controls */}\n        {currentWorkflow && (\n          <div className=\"flex items-center gap-2 mr-4\">\n            <Button\n              variant=\"outline\"\n              size=\"sm\"\n              onClick={() => {}}\n              className=\"gap-2\"\n            >\n              <Save className=\"w-4 h-4\" />\n              Save\n            </Button>\n            \n            <Button\n              variant={currentExecution ? \"destructive\" : \"default\"}\n              size=\"sm\"\n              onClick={handleRunWorkflow}\n              disabled={!!currentExecution}\n              className=\"gap-2\"\n            >\n              {currentExecution ? (\n                <>\n                  <Pause className=\"w-4 h-4\" />\n                  Running\n                </>\n              ) : (\n                <>\n                  <Play className=\"w-4 h-4\" />\n                  Run\n                </>\n              )}\n            </Button>\n            \n            <Button variant=\"outline\" size=\"sm\" className=\"gap-2\">\n              <Share className=\"w-4 h-4\" />\n              Share\n            </Button>\n          </div>\n        )}\n        \n        {/* Custom Actions */}\n        {actions && (\n          <div className=\"flex items-center gap-2 mr-4\">\n            {actions}\n          </div>\n        )}\n        \n        {/* Right side controls */}\n        <div className=\"flex items-center gap-2\">\n          {/* Collaboration indicator */}\n          <Button variant=\"ghost\" size=\"sm\" className=\"gap-2\">\n            <Users className=\"w-4 h-4\" />\n            <span className=\"text-sm\">3</span>\n          </Button>\n          \n          {/* Notifications */}\n          <Button variant=\"ghost\" size=\"icon\">\n            <Bell className=\"w-5 h-5\" />\n          </Button>\n          \n          {/* Settings */}\n          <Button variant=\"ghost\" size=\"icon\">\n            <Settings className=\"w-5 h-5\" />\n          </Button>\n          \n          {/* User menu */}\n          <Button variant=\"ghost\" size=\"icon\">\n            <User className=\"w-5 h-5\" />\n          </Button>\n        </div>\n      </div>\n    </header>\n  )\n}"