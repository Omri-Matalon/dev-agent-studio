'use client'

import React from 'react'
import { Handle, Position, NodeProps } from 'reactflow'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  Github, 
  Slack, 
  Database, 
  Cloud, 
  Webhook, 
  Mail,
  FileText,
  Settings
} from 'lucide-react'
import { NodeData, IntegrationType } from '@/types'

interface IntegrationNodeData extends NodeData {
  integrationType: IntegrationType
  action: string
  status: 'connected' | 'disconnected' | 'error'
}

export function IntegrationNode({ data, selected }: NodeProps<IntegrationNodeData>) {
  const getIntegrationIcon = () => {
    switch (data.integrationType) {
      case 'github':
      case 'gitlab':
        return <Github className="w-4 h-4" />
      case 'slack':
        return <Slack className="w-4 h-4" />
      case 'aws':
      case 'gcp':
      case 'azure':
        return <Cloud className="w-4 h-4" />
      case 'docker':
      case 'kubernetes':
        return <Database className="w-4 h-4" />
      case 'notion':
      case 'linear':
        return <FileText className="w-4 h-4" />
      default:
        return <Webhook className="w-4 h-4" />
    }
  }
  
  const getStatusColor = () => {
    switch (data.status) {
      case 'connected': return 'bg-green-100 text-green-800'
      case 'error': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }
  
  return (
    <>
      <Handle 
        type="target" 
        position={Position.Top}
        className="!bg-primary !border-primary !w-3 !h-3"
      />
      
      <Card 
        className={`min-w-[200px] border-2 transition-all duration-200 ${
          selected ? 'border-primary shadow-lg' : 'border-border hover:border-muted-foreground'
        }`}
      >
        <CardHeader className="p-3">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-md bg-purple-500 text-white">
              {getIntegrationIcon()}
            </div>
            <div className="flex-1">
              <CardTitle className="text-sm font-medium">
                {data.label}
              </CardTitle>
              <div className="text-xs text-muted-foreground capitalize">
                {data.integrationType}
              </div>
            </div>
            <Settings className="w-3 h-3 text-muted-foreground" />
          </div>
        </CardHeader>
        
        <CardContent className="p-3 pt-0">
          <div className="space-y-2">
            <Badge 
              variant="secondary" 
              className={`text-xs ${getStatusColor()}`}
            >
              {data.status}
            </Badge>
            
            <div className="text-xs text-muted-foreground">
              Action: {data.action}
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Handle 
        type="source" 
        position={Position.Bottom}
        className="!bg-primary !border-primary !w-3 !h-3"
      />
    </>
  )
}