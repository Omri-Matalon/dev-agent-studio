'use client';

import React, { useEffect, useState } from 'react';
import { WorkflowEditor } from '@/components/workflow/WorkflowEditor';
import { useAgentsStore } from '@/store/agents';
import { useWorkflowStore } from '@/store/workflow';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

export default function DemoPage() {
  const { loadAgents } = useAgentsStore();
  const { createWorkflow, addNode } = useWorkflowStore();
  const [testResult, setTestResult] = useState('');
  const [testing, setTesting] = useState(false);
  const [customPrompt, setCustomPrompt] = useState('Create a responsive login form with validation and dark mode support');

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

  const testFunctionalBackend = async () => {
    setTesting(true);
    setTestResult('Testing functional backend...');

    try {
      // Test a simple frontend developer agent
      const response = await fetch('/api/workflow/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workflowId: `demo_test_${Date.now()}`,
          nodes: [{
            id: 'agent-1',
            type: 'agent',
            agentType: 'frontend-developer',
            data: {
              name: 'Frontend Developer',
              provider: 'openai',
              input: { prompt: customPrompt }
            },
            position: { x: 100, y: 100 }
          }],
          edges: [],
          input: { prompt: customPrompt }
        })
      });

      const result = await response.json();

      if (result.success) {
        setTestResult(`✅ Backend is functional! Execution ID: ${result.executionId}\n\nPolling for results...`);

        // Poll for results
        const pollStatus = async () => {
          const statusResponse = await fetch(`/api/workflow/status/${result.executionId}`);
          const statusResult = await statusResponse.json();

          if (statusResult.success) {
            const execution = statusResult.execution;

            if (execution.status === 'completed') {
              const node = execution.nodes[0];
              if (node && node.result) {
                setTestResult(`🎉 SUCCESS! Agent completed:\n\n${JSON.stringify(node.result, null, 2)}`);
              } else {
                setTestResult(`✅ Execution completed but no results yet.`);
              }
              setTesting(false);
            } else if (execution.status === 'failed') {
              setTestResult(`❌ Execution failed: ${execution.error || 'Unknown error'}`);
              setTesting(false);
            } else if (execution.status === 'running') {
              setTestResult(`⏳ Agent is working... (${Math.round(statusResult.stats.progress)}% complete)`);
              setTimeout(pollStatus, 2000);
            }
          }
        };

        setTimeout(pollStatus, 2000);
      } else {
        setTestResult(`❌ Error: ${result.error}`);
        setTesting(false);
      }
    } catch (error: any) {
      setTestResult(`❌ Error: ${error.message}`);
      setTesting(false);
    }
  };

  return (
    <div className="h-screen w-full overflow-hidden relative">
      {/* Functional Test Panel */}
      <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-50 bg-white border border-gray-200 rounded-lg shadow-lg p-4 min-w-96 max-w-2xl">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-lg font-bold text-gray-800">🧪 Test Real AI Agent</span>
        </div>

        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Custom Prompt for Frontend Developer Agent:
            </label>
            <textarea
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={2}
              placeholder="Enter your instructions for the AI agent..."
            />
          </div>

          <div className="flex items-center gap-2">
            <Button
              onClick={testFunctionalBackend}
              disabled={testing || !customPrompt.trim()}
              size="sm"
              className="bg-green-600 hover:bg-green-700"
            >
              {testing ? 'Agent Working...' : 'Execute Agent'}
            </Button>
            <span className="text-xs text-gray-500">
              Uses OpenAI GPT-4 with specialized Frontend Developer prompts
            </span>
          </div>
        </div>

        {testResult && (
          <div className="mt-3 p-3 bg-gray-50 border rounded text-xs">
            <div className="font-medium text-gray-700 mb-1">Agent Response:</div>
            <pre className="whitespace-pre-wrap text-gray-600 max-h-32 overflow-y-auto">
              {testResult.length > 500 ? testResult.substring(0, 500) + '...\n\n[Truncated - Full response available]' : testResult}
            </pre>
          </div>
        )}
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