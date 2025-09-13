'use client'

import React from 'react'
import { Handle, Position, NodeProps } from 'reactflow'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { GitBranch, CheckCircle, XCircle } from 'lucide-react'
import { NodeData } from '@/types'

interface ConditionNodeData extends NodeData {
  condition: string
  operator: 'equals' | 'not_equals' | 'contains' | 'greater_than' | 'less_than'
  value: string
}

export function ConditionNode({ data, selected }: NodeProps<ConditionNodeData>) {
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
            <div className="p-1.5 rounded-md bg-amber-500 text-white">
              <GitBranch className="w-4 h-4" />
            </div>
            <div className="flex-1">
              <CardTitle className="text-sm font-medium">
                {data.label}
              </CardTitle>
              <div className="text-xs text-muted-foreground">
                Condition
              </div>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="p-3 pt-0">
          <div className="space-y-2">
            <div className="text-xs font-mono bg-muted p-2 rounded">
              {data.condition} {data.operator.replace('_', ' ')} {data.value}
            </div>
            
            <Badge variant="secondary" className="text-xs">
              Evaluating
            </Badge>
          </div>
        </CardContent>
      </Card>
      
      {/* True path */}
      <Handle 
        type="source" 
        position={Position.Bottom}
        id="true"
        style={{ left: '75%' }}
        className="!bg-green-500 !border-green-500 !w-3 !h-3"
      />
      
      {/* False path */}
      <Handle 
        type="source" 
        position={Position.Bottom}
        id="false"
        style={{ left: '25%' }}
        className="!bg-red-500 !border-red-500 !w-3 !h-3"
      />
      
      {/* Labels for true/false */}
      <div className="absolute -bottom-6 left-1/4 transform -translate-x-1/2">
        <div className="flex items-center gap-1 text-xs text-red-600">
          <XCircle className="w-3 h-3" />
          False
        </div>
      </div>
      <div className="absolute -bottom-6 left-3/4 transform -translate-x-1/2">
        <div className="flex items-center gap-1 text-xs text-green-600">
          <CheckCircle className="w-3 h-3" />
          True
        </div>
      </div>
    </>
  )
}