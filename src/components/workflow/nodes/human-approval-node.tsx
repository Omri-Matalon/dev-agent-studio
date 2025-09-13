'use client'

import React from 'react'
import { Handle, Position, NodeProps } from 'reactflow'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { User, Clock, CheckCircle, XCircle } from 'lucide-react'
import { NodeData } from '@/types'

interface HumanApprovalNodeData extends NodeData {
  approver: string
  status: 'pending' | 'approved' | 'rejected' | 'timeout'
  timeout?: number // in hours
}

export function HumanApprovalNode({ data, selected }: NodeProps<HumanApprovalNodeData>) {
  const getStatusColor = () => {
    switch (data.status) {
      case 'approved': return 'bg-green-100 text-green-800'
      case 'rejected': return 'bg-red-100 text-red-800'
      case 'timeout': return 'bg-yellow-100 text-yellow-800'
      default: return 'bg-blue-100 text-blue-800'
    }
  }
  
  const getStatusIcon = () => {
    switch (data.status) {
      case 'approved':
        return <CheckCircle className="w-3 h-3" />
      case 'rejected':
        return <XCircle className="w-3 h-3" />
      case 'timeout':
        return <Clock className="w-3 h-3" />
      default:
        return <Clock className="w-3 h-3" />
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
            <div className="p-1.5 rounded-md bg-pink-500 text-white">
              <User className="w-4 h-4" />
            </div>
            <div className="flex-1">
              <CardTitle className="text-sm font-medium">
                {data.label}
              </CardTitle>
              <div className="text-xs text-muted-foreground">
                Human Approval
              </div>
            </div>
            {getStatusIcon()}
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
              Approver: {data.approver}
            </div>
            
            {data.timeout && data.status === 'pending' && (
              <div className="text-xs text-muted-foreground">
                Timeout: {data.timeout}h
              </div>
            )}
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