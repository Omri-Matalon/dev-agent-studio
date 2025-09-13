'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { 
  Bot,
  Zap,
  GitBranch,
  Webhook,
  Bell,
  User,
  Search,
  Plus
} from 'lucide-react'
import { useWorkflowStore } from '@/lib/store/workflow-store'
import { useAgentStore } from '@/lib/store/agent-store'
import { NodeType } from '@/types'
import { cn } from '@/lib/utils'

interface NodeTemplate {
  type: NodeType
  label: string
  description: string
  icon: React.ComponentType<{ className?: string }>
  category: 'triggers' | 'agents' | 'logic' | 'integrations' | 'notifications' | 'approvals'
  color: string
}

const nodeTemplates: NodeTemplate[] = [
  {
    type: 'trigger',
    label: 'Git Push Trigger',
    description: 'Trigger on git push events',
    icon: Zap,
    category: 'triggers',
    color: 'bg-green-500'
  },
  {
    type: 'trigger',
    label: 'Schedule Trigger',
    description: 'Run on a schedule (cron)',
    icon: Zap,
    category: 'triggers',
    color: 'bg-amber-500'
  },
  {
    type: 'trigger',
    label: 'Webhook Trigger',
    description: 'Trigger via HTTP webhook',
    icon: Webhook,
    category: 'triggers',
    color: 'bg-green-500'
  },
  {
    type: 'agent',
    label: 'Code Review Agent',
    description: 'Automated code review',
    icon: Bot,
    category: 'agents',
    color: 'bg-blue-500'
  },
  {
    type: 'agent',
    label: 'Testing Agent',
    description: 'Run automated tests',
    icon: Bot,
    category: 'agents',
    color: 'bg-purple-500'
  },
  {
    type: 'agent',
    label: 'Deployment Agent',
    description: 'Handle deployments',
    icon: Bot,
    category: 'agents',
    color: 'bg-orange-500'
  },
  {
    type: 'condition',
    label: 'Branch Condition',
    description: 'Check git branch name',
    icon: GitBranch,
    category: 'logic',
    color: 'bg-amber-500'
  },
  {
    type: 'condition',
    label: 'Test Results Condition',
    description: 'Check test pass/fail',
    icon: GitBranch,
    category: 'logic',
    color: 'bg-amber-500'
  },
  {
    type: 'integration',
    label: 'GitHub Integration',
    description: 'Connect with GitHub',
    icon: Webhook,
    category: 'integrations',
    color: 'bg-purple-500'
  },
  {
    type: 'integration',
    label: 'Slack Integration',
    description: 'Send Slack messages',
    icon: Webhook,
    category: 'integrations',
    color: 'bg-purple-500'
  },
  {
    type: 'integration',
    label: 'Jira Integration',
    description: 'Update Jira tickets',
    icon: Webhook,
    category: 'integrations',
    color: 'bg-purple-500'
  },
  {
    type: 'notification',
    label: 'Email Notification',
    description: 'Send email alerts',
    icon: Bell,
    category: 'notifications',
    color: 'bg-red-500'
  },
  {
    type: 'notification',
    label: 'Slack Notification',
    description: 'Send Slack messages',
    icon: Bell,
    category: 'notifications',
    color: 'bg-red-500'
  },
  {
    type: 'human-approval',
    label: 'Code Review Approval',
    description: 'Require human approval',
    icon: User,
    category: 'approvals',
    color: 'bg-pink-500'
  },
  {
    type: 'human-approval',
    label: 'Deployment Approval',
    description: 'Approve production deploys',
    icon: User,
    category: 'approvals',
    color: 'bg-pink-500'
  }
]

const categories = [
  { id: 'all', label: 'All Nodes', count: nodeTemplates.length },
  { id: 'triggers', label: 'Triggers', count: nodeTemplates.filter(n => n.category === 'triggers').length },
  { id: 'agents', label: 'Agents', count: nodeTemplates.filter(n => n.category === 'agents').length },
  { id: 'logic', label: 'Logic', count: nodeTemplates.filter(n => n.category === 'logic').length },
  { id: 'integrations', label: 'Integrations', count: nodeTemplates.filter(n => n.category === 'integrations').length },
  { id: 'notifications', label: 'Notifications', count: nodeTemplates.filter(n => n.category === 'notifications').length },
  { id: 'approvals', label: 'Approvals', count: nodeTemplates.filter(n => n.category === 'approvals').length }
]

interface NodePaletteProps {
  className?: string
}

export function NodePalette({ className }: NodePaletteProps) {
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')
  const { addNode } = useWorkflowStore()
  const { agents } = useAgentStore()

  const filteredNodes = nodeTemplates.filter(node => {
    const matchesCategory = selectedCategory === 'all' || node.category === selectedCategory
    const matchesSearch = node.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         node.description.toLowerCase().includes(searchTerm.toLowerCase())
    return matchesCategory && matchesSearch
  })

  const handleNodeAdd = (template: NodeTemplate) => {
    // Generate a default configuration based on node type
    let defaultConfig = {}
    let agentId = undefined

    if (template.type === 'agent') {
      // Find a suitable agent for this node
      const availableAgents = agents.filter(a => a.status === 'active')
      if (availableAgents.length > 0) {
        agentId = availableAgents[0].id
      }
    }

    if (template.type === 'trigger') {
      if (template.label.includes('Schedule')) {
        defaultConfig = { schedule: '0 9 * * 1-5', triggerType: 'schedule' }
      } else if (template.label.includes('Git')) {
        defaultConfig = { repository: 'main', triggerType: 'git-push' }
      } else {
        defaultConfig = { webhook_url: '', triggerType: 'webhook' }
      }
    }

    if (template.type === 'condition') {
      defaultConfig = {
        condition: 'branch',
        operator: 'equals',
        value: 'main'
      }
    }

    if (template.type === 'integration') {
      if (template.label.includes('GitHub')) {
        defaultConfig = { integrationType: 'github', action: 'create_pull_request', status: 'connected' }
      } else if (template.label.includes('Slack')) {
        defaultConfig = { integrationType: 'slack', action: 'send_message', status: 'connected' }
      } else if (template.label.includes('Jira')) {
        defaultConfig = { integrationType: 'jira', action: 'update_ticket', status: 'connected' }
      }
    }

    if (template.type === 'notification') {
      if (template.label.includes('Email')) {
        defaultConfig = { 
          notificationType: 'email',
          recipients: ['team@company.com'],
          template: 'Build completed successfully'
        }
      } else {
        defaultConfig = {
          notificationType: 'slack',
          recipients: ['#dev-team'],
          template: 'Build completed'
        }
      }
    }

    if (template.type === 'human-approval') {
      defaultConfig = {
        approver: 'team-lead@company.com',
        status: 'pending',
        timeout: 24
      }
    }

    addNode({
      type: template.type,
      position: { 
        x: Math.random() * 300 + 100, 
        y: Math.random() * 300 + 100 
      },
      data: {
        label: template.label,
        agentId,
        configuration: defaultConfig,
        ...defaultConfig
      }
    })
  }

  return (
    <Card className={cn("h-full flex flex-col", className)}>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">Node Palette</CardTitle>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search nodes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
          />
        </div>
      </CardHeader>

      <CardContent className="flex-1 p-0">
        {/* Category filters */}
        <div className="px-4 pb-4">
          <div className="flex flex-wrap gap-1">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={cn(
                  "px-2 py-1 text-xs rounded-md transition-colors",
                  selectedCategory === category.id
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-muted-foreground/10"
                )}
              >
                {category.label}
                <Badge variant="secondary" className="ml-1 text-xs">
                  {category.count}
                </Badge>
              </button>
            ))}
          </div>
        </div>

        {/* Node list */}
        <div className="px-4 space-y-2 max-h-[600px] overflow-y-auto">
          {filteredNodes.map((node, index) => (
            <div
              key={`${node.type}-${index}`}
              onClick={() => handleNodeAdd(node)}
              className="p-3 rounded-lg border border-border hover:border-muted-foreground cursor-pointer transition-all hover:shadow-sm group"
            >
              <div className="flex items-start gap-3">
                <div className={cn("p-2 rounded-md text-white", node.color)}>
                  <node.icon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm text-foreground group-hover:text-primary transition-colors">
                    {node.label}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    {node.description}
                  </div>
                  <Badge 
                    variant="outline" 
                    className="mt-2 text-xs capitalize"
                  >
                    {node.category.slice(0, -1)}
                  </Badge>
                </div>
                <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                  <Plus className="w-4 h-4 text-muted-foreground" />
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredNodes.length === 0 && (
          <div className="px-4 py-8 text-center text-muted-foreground">
            <Search className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No nodes found</p>
            <p className="text-xs">Try adjusting your search or filters</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}