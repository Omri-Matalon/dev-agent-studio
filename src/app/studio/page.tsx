'use client'

import React, { useState } from 'react'
import { Sidebar } from '@/components/layout/sidebar'
import { Header } from '@/components/layout/header'
import { WorkflowCanvas } from '@/components/workflow/workflow-canvas'
import { NodePalette } from '@/components/workflow/node-palette'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Settings, 
  Layers, 
  Eye,
  EyeOff,
  Maximize2,
  Minimize2,
  Plus,
  Save,
  Download,
  Upload
} from 'lucide-react'
import { useWorkflowStore } from '@/lib/store/workflow-store'

export default function StudioPage() {
  const [rightPanelVisible, setRightPanelVisible] = useState(true)
  const [leftPanelVisible, setLeftPanelVisible] = useState(true)
  const [isFullscreen, setIsFullscreen] = useState(false)
  
  const { 
    currentWorkflow, 
    workflows,
    createWorkflow,
    setCurrentWorkflow
  } = useWorkflowStore()

  const handleNewWorkflow = () => {
    const workflow = createWorkflow(
      `Workflow ${workflows.length + 1}`,
      'New development workflow'
    )
    setCurrentWorkflow(workflow)
  }

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen)
    if (!isFullscreen) {
      setLeftPanelVisible(false)
      setRightPanelVisible(false)
    } else {
      setLeftPanelVisible(true)
      setRightPanelVisible(true)
    }
  }

  return (
    <div className="flex h-screen bg-background">
      {!isFullscreen && <Sidebar className="w-64 hidden lg:block" />}
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
          title={currentWorkflow?.name || "Workflow Studio"}
          subtitle={currentWorkflow?.description || "Visual workflow builder for development automation"}
          actions={
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={handleNewWorkflow}>
                <Plus className="w-4 h-4 mr-1" />
                New
              </Button>
              <Button variant="outline" size="sm">
                <Upload className="w-4 h-4 mr-1" />
                Import
              </Button>
              <Button variant="outline" size="sm">
                <Download className="w-4 h-4 mr-1" />
                Export
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setLeftPanelVisible(!leftPanelVisible)}
              >
                {leftPanelVisible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={toggleFullscreen}
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </Button>
            </div>
          }
        />
        
        <div className="flex flex-1 overflow-hidden">
          {/* Left Panel - Node Palette */}
          {leftPanelVisible && !isFullscreen && (
            <div className="w-80 border-r border-border bg-card">
              <NodePalette />
            </div>
          )}
          
          {/* Main Canvas Area */}
          <div className="flex-1 relative">
            {currentWorkflow ? (
              <WorkflowCanvas />
            ) : (
              <div className="h-full flex items-center justify-center bg-muted/20">
                <Card className="w-96">
                  <CardHeader className="text-center">
                    <CardTitle>Welcome to Workflow Studio</CardTitle>
                  </CardHeader>
                  <CardContent className="text-center space-y-4">
                    <p className="text-muted-foreground">
                      Create a new workflow to start building automated development processes.
                    </p>
                    <div className="space-y-2">
                      <Button onClick={handleNewWorkflow} className="w-full">
                        <Plus className="w-4 h-4 mr-2" />
                        Create New Workflow
                      </Button>
                      <div className="text-sm text-muted-foreground">
                        or select an existing workflow:
                      </div>
                      {workflows.length > 0 ? (
                        <div className="space-y-1">
                          {workflows.slice(0, 3).map(workflow => (
                            <Button 
                              key={workflow.id}
                              variant="outline" 
                              size="sm"
                              onClick={() => setCurrentWorkflow(workflow)}
                              className="w-full justify-between"
                            >
                              <span>{workflow.name}</span>
                              <Badge variant="secondary" className="ml-2">
                                {workflow.status}
                              </Badge>
                            </Button>
                          ))}
                          {workflows.length > 3 && (
                            <p className="text-xs text-muted-foreground">
                              +{workflows.length - 3} more workflows
                            </p>
                          )}
                        </div>
                      ) : (
                        <p className="text-xs text-muted-foreground">
                          No existing workflows found
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
          
          {/* Right Panel - Properties & Settings */}
          {rightPanelVisible && !isFullscreen && (
            <div className="w-80 border-l border-border bg-card">
              <Card className="h-full rounded-none border-0">
                <CardHeader className="border-b">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Settings className="w-4 h-4" />
                    Properties
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <Tabs defaultValue="workflow" className="w-full">
                    <TabsList className="grid w-full grid-cols-3">
                      <TabsTrigger value="workflow" className="text-xs">Workflow</TabsTrigger>
                      <TabsTrigger value="node" className="text-xs">Node</TabsTrigger>
                      <TabsTrigger value="execution" className="text-xs">Execution</TabsTrigger>
                    </TabsList>
                    
                    <TabsContent value="workflow" className="p-4 space-y-4">
                      {currentWorkflow ? (
                        <div className="space-y-4">
                          <div>
                            <label className="text-sm font-medium">Name</label>
                            <div className="text-sm text-muted-foreground mt-1">
                              {currentWorkflow.name}
                            </div>
                          </div>
                          
                          <div>
                            <label className="text-sm font-medium">Description</label>
                            <div className="text-sm text-muted-foreground mt-1">
                              {currentWorkflow.description}
                            </div>
                          </div>
                          
                          <div>
                            <label className="text-sm font-medium">Status</label>
                            <div className="mt-1">
                              <Badge variant="secondary">
                                {currentWorkflow.status}
                              </Badge>
                            </div>
                          </div>
                          
                          <div>
                            <label className="text-sm font-medium">Sprint Phase</label>
                            <div className="mt-1">
                              <Badge variant="outline">
                                {currentWorkflow.sprintPhase}
                              </Badge>
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="text-sm font-medium">Nodes</label>
                              <div className="text-lg font-bold">
                                {currentWorkflow.nodes.length}
                              </div>
                            </div>
                            <div>
                              <label className="text-sm font-medium">Edges</label>
                              <div className="text-lg font-bold">
                                {currentWorkflow.edges.length}
                              </div>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="text-center py-8 text-muted-foreground">
                          <Layers className="w-8 h-8 mx-auto mb-2 opacity-50" />
                          <p className="text-sm">No workflow selected</p>
                        </div>
                      )}
                    </TabsContent>
                    
                    <TabsContent value="node" className="p-4">
                      <div className="text-center py-8 text-muted-foreground">
                        <Settings className="w-8 h-8 mx-auto mb-2 opacity-50" />
                        <p className="text-sm">Select a node to edit properties</p>
                      </div>
                    </TabsContent>
                    
                    <TabsContent value="execution" className="p-4">
                      <div className="text-center py-8 text-muted-foreground">
                        <Settings className="w-8 h-8 mx-auto mb-2 opacity-50" />
                        <p className="text-sm">Execution details will appear here</p>
                      </div>
                    </TabsContent>
                  </Tabs>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}