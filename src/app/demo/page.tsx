'use client';

import React, { useEffect } from 'react';
import { WorkflowEditor } from '@/components/workflow/WorkflowEditor';
import { useAgentsStore } from '@/store/agents';
import { useWorkflowStore } from '@/store/workflow';

export default function DemoPage() {
  const { loadAgents } = useAgentsStore();
  const { createWorkflow, addNode } = useWorkflowStore();

  useEffect(() => {
    // Initialize with demo data
    loadAgents();
    createWorkflow('🚀 6-Day Sprint Demo', 'Automated software development workflow using specialized AI agents');
    
    // Add some demo nodes after a brief delay
    setTimeout(() => {
      // Add a trigger node
      addNode({
        id: 'trigger-1',
        type: 'trigger',
        position: { x: 250, y: 50 },
        data: {
          agentId: 'manual-trigger',
          agentType: 'trigger',
          label: 'Sprint Start',
          inputs: { triggerType: 'manual' },
          status: 'completed',
        },
      });

      // Add a frontend developer node
      addNode({
        id: 'frontend-1',
        type: 'agent',
        position: { x: 100, y: 200 },
        data: {
          agentId: 'frontend-developer',
          agentType: 'frontend',
          label: 'UI Development',
          inputs: {
            requirements: 'Build responsive dashboard with React',
            framework: 'React + TypeScript',
            styling: 'Tailwind CSS'
          },
          status: 'running',
        },
      });

      // Add a backend developer node
      addNode({
        id: 'backend-1',
        type: 'agent',
        position: { x: 400, y: 200 },
        data: {
          agentId: 'backend-developer',
          agentType: 'backend',
          label: 'API Development',
          inputs: {
            requirements: 'Create REST API with authentication',
            database: 'PostgreSQL',
            framework: 'Node.js + Express'
          },
          status: 'running',
        },
      });

      // Add a QA tester node
      addNode({
        id: 'qa-1',
        type: 'agent',
        position: { x: 250, y: 350 },
        data: {
          agentId: 'qa-tester',
          agentType: 'testing',
          label: 'Quality Assurance',
          inputs: {
            application_url: 'http://localhost:3000',
            test_scenarios: 'User authentication, dashboard functionality',
            browsers: ['Chrome', 'Firefox', 'Safari']
          },
          status: 'idle',
        },
      });

      // Add a DevOps node
      addNode({
        id: 'devops-1',
        type: 'agent',
        position: { x: 250, y: 500 },
        data: {
          agentId: 'devops-engineer',
          agentType: 'infrastructure',
          label: 'Deployment',
          inputs: {
            repository: 'https://github.com/user/project',
            platform: 'Vercel',
            environment: { NODE_ENV: 'production' }
          },
          status: 'idle',
        },
      });
    }, 1000);
  }, [loadAgents, createWorkflow, addNode]);

  return (
    <div className="h-screen w-full overflow-hidden relative">
      {/* Demo Banner */}
      <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-50 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-2 rounded-full shadow-lg">
        <span className="text-sm font-medium">
          🎯 Dev Agent Studio Demo - Visual Software Development Automation
        </span>
      </div>
      
      <WorkflowEditor />
      
      {/* Feature Highlights */}
      <div className="absolute bottom-4 right-4 max-w-sm bg-white/90 backdrop-blur-sm rounded-lg shadow-lg p-4">
        <h3 className="font-bold text-lg mb-2">✨ Key Features</h3>
        <ul className="text-sm space-y-1">
          <li>🎨 <strong>Visual Workflow Builder</strong> - Drag & drop agents</li>
          <li>🤖 <strong>Specialized AI Agents</strong> - Frontend, Backend, QA, DevOps</li>
          <li>⚡ <strong>Real-time Execution</strong> - Live monitoring & logs</li>
          <li>🔄 <strong>6-Day Sprint Methodology</strong> - Rapid prototyping</li>
          <li>🔗 <strong>Dev Tool Integrations</strong> - GitHub, Vercel, Jira</li>
          <li>👥 <strong>Team Collaboration</strong> - Multi-user workflows</li>
        </ul>
      </div>
    </div>
  );
}