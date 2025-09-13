'use client';

import React from 'react';
import { Search, X, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAgentsStore } from '@/store/agents';
import { useWorkflowStore } from '@/store/workflow';
import { AgentType } from '@/types';
import { cn } from '@/lib/utils';

interface NodePanelProps {
  onClose: () => void;
}

const categoryColors = {
  engineering: 'bg-blue-100 text-blue-800',
  design: 'bg-pink-100 text-pink-800',
  marketing: 'bg-orange-100 text-orange-800',
  qa: 'bg-purple-100 text-purple-800',
  devops: 'bg-yellow-100 text-yellow-800',
};

const AgentCard: React.FC<{ agent: AgentType }> = ({ agent }) => {
  const { addNode } = useWorkflowStore();

  const handleDragStart = (event: React.DragEvent, agent: AgentType) => {
    event.dataTransfer.setData('application/reactflow', JSON.stringify({
      type: 'agent',
      agentId: agent.id,
      agentType: agent.type,
      label: agent.name,
    }));
    event.dataTransfer.effectAllowed = 'move';
  };

  const handleAddNode = () => {
    addNode({
      type: 'agent',
      position: { x: Math.random() * 400, y: Math.random() * 300 },
      data: {
        agentId: agent.id,
        agentType: agent.type,
        label: agent.name,
        inputs: {},
        status: 'idle',
      },
    });
  };

  return (
    <Card 
      className="cursor-move hover:shadow-md transition-shadow"
      draggable
      onDragStart={(e) => handleDragStart(e, agent)}
      onClick={handleAddNode}
    >
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">{agent.icon}</span>
            <div>
              <CardTitle className="text-sm">{agent.name}</CardTitle>
              <span 
                className={cn(
                  "inline-block px-2 py-1 rounded text-xs font-medium",
                  categoryColors[agent.category]
                )}
              >
                {agent.category}
              </span>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <CardDescription className="text-xs mb-2">
          {agent.description}
        </CardDescription>
        <div className="flex flex-wrap gap-1">
          {agent.capabilities.slice(0, 3).map((capability) => (
            <span 
              key={capability} 
              className="inline-block px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs"
            >
              {capability}
            </span>
          ))}
          {agent.capabilities.length > 3 && (
            <span className="inline-block px-2 py-1 bg-gray-100 text-gray-500 rounded text-xs">
              +{agent.capabilities.length - 3} more
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export const NodePanel: React.FC<NodePanelProps> = ({ onClose }) => {
  const {
    searchQuery,
    selectedCategory,
    setSearchQuery,
    setSelectedCategory,
    getFilteredAgents,
  } = useAgentsStore();

  const filteredAgents = getFilteredAgents();

  const categories = [
    { id: 'all', label: 'All', count: filteredAgents.length },
    { id: 'engineering', label: 'Engineering', count: filteredAgents.filter(a => a.category === 'engineering').length },
    { id: 'design', label: 'Design', count: filteredAgents.filter(a => a.category === 'design').length },
    { id: 'marketing', label: 'Marketing', count: filteredAgents.filter(a => a.category === 'marketing').length },
    { id: 'qa', label: 'QA', count: filteredAgents.filter(a => a.category === 'qa').length },
    { id: 'devops', label: 'DevOps', count: filteredAgents.filter(a => a.category === 'devops').length },
  ];

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold">Agent Library</h2>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>
        
        {/* Search */}
        <div className="relative mb-3">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search agents..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Categories */}
        <div className="flex flex-wrap gap-1">
          {categories.map((category) => (
            <Button
              key={category.id}
              variant={selectedCategory === category.id ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory(category.id)}
              className="text-xs"
            >
              {category.label}
              <span className="ml-1 px-1.5 py-0.5 bg-gray-200 text-gray-600 rounded text-xs">
                {category.count}
              </span>
            </Button>
          ))}
        </div>
      </div>

      {/* Agent List */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="space-y-3">
          {filteredAgents.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Filter className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <p className="text-sm">No agents found</p>
              <p className="text-xs text-gray-400">Try adjusting your search or filters</p>
            </div>
          ) : (
            filteredAgents.map((agent) => (
              <AgentCard key={agent.id} agent={agent} />
            ))
          )}
        </div>
      </div>

      {/* Instructions */}
      <div className="p-4 border-t bg-gray-50">
        <p className="text-xs text-gray-600">
          💡 <strong>Tip:</strong> Drag and drop agents into the workflow editor or click to add them.
        </p>
      </div>
    </div>
  );
};