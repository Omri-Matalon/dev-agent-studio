'use client'

import React from 'react'
import { Handle, Position, NodeProps } from 'reactflow'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Zap, Clock, GitBranch, Webhook } from 'lucide-react'
import { NodeData } from '@/types'

interface TriggerNodeData extends NodeData {
  triggerType: 'webhook' | 'schedule' | 'git-push' | 'pull-request' | 'manual'
  configuration: {
    schedule?: string
    repository?: string
    webhook_url?: string
  }
}

export function TriggerNode({ data, selected }: NodeProps<TriggerNodeData>) {
  const getTriggerIcon = () => {
    switch (data.triggerType) {
      case 'webhook':
        return <Webhook className="w-4 h-4" />
      case 'schedule':
        return <Clock className="w-4 h-4" />
      case 'git-push':
      case 'pull-request':
        return <GitBranch className="w-4 h-4" />
      default:
        return <Zap className="w-4 h-4" />
    }
  }
  
  const getTriggerColor = () => {
    switch (data.triggerType) {
      case 'webhook': return '#10b981'
      case 'schedule': return '#f59e0b'
      case 'git-push': return '#8b5cf6'
      case 'pull-request': return '#3b82f6'
      default: return '#6b7280'
    }
  }
  
  const triggerColor = getTriggerColor()
  
  return (
    <>
      <Handle 
        type="source" 
        position={Position.Bottom}
        className="!bg-primary !border-primary !w-3 !h-3"
      />
      
      <Card 
        className={`min-w-[200px] border-2 transition-all duration-200 ${
          selected ? 'border-primary shadow-lg' : 'border-border hover:border-muted-foreground'
        }`}
        style={{ borderColor: selected ? triggerColor : undefined }}
      >
        <CardHeader className="p-3">
          <div className="flex items-center gap-2">
            <div 
              className="p-1.5 rounded-md text-white"
              style={{ backgroundColor: triggerColor }}
            >
              {getTriggerIcon()}
            </div>
            <div className="flex-1">
              <CardTitle className="text-sm font-medium">
                {data.label}
              </CardTitle>
              <div className="text-xs text-muted-foreground">
                {data.triggerType.replace('-', ' ')}
              </div>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="p-3 pt-0">
          <div className="space-y-2">
            <Badge 
              variant="secondary" 
              className="text-xs bg-green-100 text-green-800"
            >
              Ready
            </Badge>
            
            {data.triggerType === 'schedule' && data.configuration.schedule && (
              <div className="text-xs text-muted-foreground">
                Schedule: {data.configuration.schedule}
              </div>
            )}
            
            {data.triggerType === 'git-push' && data.configuration.repository && (
              <div className="text-xs text-muted-foreground">
                Repo: {data.configuration.repository}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </>
  )
}