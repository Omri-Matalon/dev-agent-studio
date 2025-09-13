'use client'

import React from 'react'
import { Handle, Position, NodeProps } from 'reactflow'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Bot, Settings, Play, Pause } from 'lucide-react'
import { useAgentStore } from '@/lib/store/agent-store'
import { getAgentColor } from '@/lib/utils'
import { NodeData } from '@/types'

interface AgentNodeData extends NodeData {
  agentId: string
  status: 'idle' | 'running' | 'completed' | 'failed'
}

export function AgentNode({ data, selected }: NodeProps<AgentNodeData>) {
  const { agents } = useAgentStore()
  const agent = agents.find(a => a.id === data.agentId)
  
  if (!agent) {
    return (
      <Card className={`min-w-[200px] border-2 ${selected ? 'border-primary' : 'border-destructive'}`}>
        <CardContent className="p-3">
          <div className="text-sm text-destructive-foreground">
            Agent not found
          </div>
        </CardContent>
        <Handle type="target" position={Position.Top} />
        <Handle type="source" position={Position.Bottom} />
      </Card>
    )
  }
  
  const agentColor = getAgentColor(agent.type)
  const statusColors = {
    idle: 'bg-gray-100 text-gray-800',
    running: 'bg-blue-100 text-blue-800',
    completed: 'bg-green-100 text-green-800',
    failed: 'bg-red-100 text-red-800'
  }
  
  return (
    <>
      <Handle 
        type="target" 
        position={Position.Top}
        className="!bg-primary !border-primary !w-3 !h-3"
      />
      
      <Card 
        className={`min-w-[250px] border-2 transition-all duration-200 ${
          selected ? 'border-primary shadow-lg' : 'border-border hover:border-muted-foreground'
        }`}
        style={{ borderColor: selected ? agentColor : undefined }}
      >
        <CardHeader className="p-3 pb-2">
          <div className="flex items-center gap-2">
            <div 
              className="p-1.5 rounded-md text-white"
              style={{ backgroundColor: agentColor }}
            >
              <Bot className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <CardTitle className="text-sm font-medium truncate">
                {agent.name}
              </CardTitle>
              <div className="text-xs text-muted-foreground truncate">
                {agent.type.replace('-', ' ')}
              </div>
            </div>
            <div className="flex items-center gap-1">
              {data.status === 'running' ? (
                <Play className="w-3 h-3 text-blue-600" />
              ) : data.status === 'completed' ? (
                <div className="w-3 h-3 rounded-full bg-green-600" />
              ) : data.status === 'failed' ? (
                <div className="w-3 h-3 rounded-full bg-red-600" />
              ) : (
                <Pause className="w-3 h-3 text-gray-400" />
              )}
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="p-3 pt-0">
          <div className="space-y-2">
            <Badge 
              variant="secondary" 
              className={`text-xs ${statusColors[data.status]}`}
            >
              {data.status}
            </Badge>
            
            {agent.description && (
              <p className="text-xs text-muted-foreground line-clamp-2">
                {agent.description}
              </p>
            )}
            
            {agent.capabilities.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {agent.capabilities.slice(0, 2).map((capability, index) => (
                  <Badge 
                    key={index}
                    variant="outline" 
                    className="text-xs px-1.5 py-0.5"
                  >
                    {capability}
                  </Badge>
                ))}
                {agent.capabilities.length > 2 && (
                  <Badge variant="outline" className="text-xs px-1.5 py-0.5">
                    +{agent.capabilities.length - 2}
                  </Badge>
                )}
              </div>
            )}
            
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>{agent.department}</span>
              <Settings className="w-3 h-3" />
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