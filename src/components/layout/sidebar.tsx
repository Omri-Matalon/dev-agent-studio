'use client'

import React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { 
  Bot,
  Workflow,
  Monitor,
  Users,
  Settings,
  Home,
  Zap,
  GitBranch,
  Database,
  Shield,
  Palette
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { useAgentStore } from '@/lib/store/agent-store'
import { useWorkflowStore } from '@/lib/store/workflow-store'

const navigation = [
  { name: 'Dashboard', href: '/', icon: Home },
  { name: 'Workflows', href: '/studio', icon: Workflow },
  { name: 'Agents', href: '/agents', icon: Bot },
  { name: 'Monitoring', href: '/monitoring', icon: Monitor },
  { name: 'Team', href: '/team', icon: Users },
  { name: 'Settings', href: '/settings', icon: Settings },
]

const agentCategories = [
  { 
    name: 'Engineering',
    agents: ['frontend-developer', 'backend-developer', 'devops-engineer'],
    icon: GitBranch,
    color: 'bg-blue-500'
  },
  { 
    name: 'Quality Assurance',
    agents: ['qa-tester', 'security-analyst'],
    icon: Shield,
    color: 'bg-green-500'
  },
  { 
    name: 'Product & Design',
    agents: ['product-manager', 'designer'],
    icon: Palette,
    color: 'bg-purple-500'
  },
  { 
    name: 'Data & Docs',
    agents: ['data-engineer', 'documentation-writer'],
    icon: Database,
    color: 'bg-orange-500'
  },
]

interface SidebarProps {
  className?: string
}

export function Sidebar({ className }: SidebarProps) {
  const pathname = usePathname()
  const { agents } = useAgentStore()
  const { workflows, executions } = useWorkflowStore()
  
  const activeAgents = agents.filter(agent => agent.status === 'active')
  const runningExecutions = executions.filter(exec => exec.status === 'running')

  return (
    <div className={cn(
      "flex flex-col h-full bg-card border-r border-border",
      className
    )}>
      {/* Logo and Title */}
      <div className="p-6 border-b border-border">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-primary rounded-lg">
            <Zap className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="font-semibold text-lg">Dev Agent Studio</h1>
            <p className="text-xs text-muted-foreground">Visual Workflow Builder</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {navigation.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-colors",
                isActive 
                  ? "bg-primary text-primary-foreground" 
                  : "text-foreground hover:bg-accent hover:text-accent-foreground"
              )}
            >
              <item.icon className="w-4 h-4" />
              {item.name}
              {item.name === 'Workflows' && workflows.length > 0 && (
                <Badge variant="secondary" className="ml-auto text-xs">
                  {workflows.length}
                </Badge>
              )}
              {item.name === 'Monitoring' && runningExecutions.length > 0 && (
                <Badge variant="destructive" className="ml-auto text-xs">
                  {runningExecutions.length}
                </Badge>
              )}
            </Link>
          )
        })}
      </nav>

      {/* Agent Categories */}
      <div className="p-4 border-t border-border">
        <h3 className="text-sm font-medium text-muted-foreground mb-3">
          Agent Categories
        </h3>
        <div className="space-y-2">
          {agentCategories.map((category) => {
            const categoryAgents = agents.filter(agent => 
              category.agents.includes(agent.type)
            )
            const activeCategoryAgents = categoryAgents.filter(agent => 
              agent.status === 'active'
            )
            
            return (
              <div
                key={category.name}
                className="flex items-center gap-2 p-2 rounded-md hover:bg-accent cursor-pointer"
              >
                <div className={cn("p-1 rounded text-white", category.color)}>
                  <category.icon className="w-3 h-3" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-medium truncate">
                    {category.name}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {activeCategoryAgents.length}/{categoryAgents.length} active
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Stats */}
      <div className="p-4 border-t border-border bg-muted/50">
        <div className="grid grid-cols-2 gap-4 text-center">
          <div>
            <div className="text-lg font-bold text-foreground">
              {activeAgents.length}
            </div>
            <div className="text-xs text-muted-foreground">
              Active Agents
            </div>
          </div>
          <div>
            <div className="text-lg font-bold text-foreground">
              {workflows.length}
            </div>
            <div className="text-xs text-muted-foreground">
              Workflows
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}