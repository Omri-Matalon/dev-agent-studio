'use client'

import React from 'react'
import { Handle, Position, NodeProps } from 'reactflow'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Bell, Mail, MessageSquare, Smartphone } from 'lucide-react'
import { NodeData } from '@/types'

interface NotificationNodeData extends NodeData {
  notificationType: 'email' | 'slack' | 'sms' | 'push'
  recipients: string[]
  template: string
}

export function NotificationNode({ data, selected }: NodeProps<NotificationNodeData>) {
  const getNotificationIcon = () => {
    switch (data.notificationType) {
      case 'email':
        return <Mail className="w-4 h-4" />
      case 'slack':
        return <MessageSquare className="w-4 h-4" />
      case 'sms':
      case 'push':
        return <Smartphone className="w-4 h-4" />
      default:
        return <Bell className="w-4 h-4" />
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
            <div className="p-1.5 rounded-md bg-red-500 text-white">
              {getNotificationIcon()}
            </div>
            <div className="flex-1">
              <CardTitle className="text-sm font-medium">
                {data.label}
              </CardTitle>
              <div className="text-xs text-muted-foreground capitalize">
                {data.notificationType} notification
              </div>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="p-3 pt-0">
          <div className="space-y-2">
            <Badge variant="secondary" className="text-xs">
              Ready to send
            </Badge>
            
            <div className="text-xs text-muted-foreground">
              Recipients: {data.recipients.length}
            </div>
            
            {data.template && (
              <div className="text-xs text-muted-foreground truncate">
                Template: {data.template}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </>
  )
}