'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AgentType, getAgentPrompt, getAllAgentTypes } from '@/lib/agents/prompts';
import { LLMProviderFactory } from '@/lib/llm/providers';

export default function TestPage() {
  const [selectedAgent, setSelectedAgent] = useState<AgentType>(AgentType.FRONTEND_DEVELOPER);
  const [prompt, setPrompt] = useState('Create a responsive login form with validation');
  const [provider, setProvider] = useState('openai');
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);
  const [executionId, setExecutionId] = useState('');
  const [workflowStatus, setWorkflowStatus] = useState<any>(null);

  const testAgent = async () => {
    setLoading(true);
    setResponse('');

    try {
      // Test simple workflow with single agent
      const nodes = [{
        id: 'agent-1',
        type: 'agent',
        agentType: selectedAgent,
        data: {
          name: selectedAgent,
          provider,
          input: { prompt }
        },
        position: { x: 100, y: 100 }
      }];

      const edges: any[] = [];

      const workflowResponse = await fetch('/api/workflow/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workflowId: `test_${Date.now()}`,
          nodes,
          edges,
          input: { prompt }
        })
      });

      const result = await workflowResponse.json();

      if (result.success) {
        setExecutionId(result.executionId);
        setResponse(`Execution started with ID: ${result.executionId}`);

        // Poll for results
        pollStatus(result.executionId);
      } else {
        setResponse(`Error: ${result.error}`);
      }
    } catch (error) {
      setResponse(`Error: ${error.message}`);
    }

    setLoading(false);
  };

  const pollStatus = async (execId: string) => {
    const pollInterval = setInterval(async () => {
      try {
        const statusResponse = await fetch(`/api/workflow/status/${execId}`);
        const statusResult = await statusResponse.json();

        if (statusResult.success) {
          setWorkflowStatus(statusResult);

          if (statusResult.execution.status !== 'running') {
            clearInterval(pollInterval);

            // Show final results
            const node = statusResult.execution.nodes[0];
            if (node && node.result) {
              setResponse(JSON.stringify(node.result, null, 2));
            }
          }
        }
      } catch (error) {
        clearInterval(pollInterval);
        console.error('Polling error:', error);
      }
    }, 1000);
  };

  return (
    <div className=\"container mx-auto p-6 space-y-6\">
      <div className=\"text-center mb-8\">
        <h1 className=\"text-3xl font-bold mb-2\">🧪 Agent Test Lab</h1>
        <p className=\"text-muted-foreground\">Test individual agents with real LLM integration</p>
      </div>

      <div className=\"grid grid-cols-1 lg:grid-cols-2 gap-6\">
        {/* Test Configuration */}
        <Card>
          <CardHeader>
            <CardTitle>Test Configuration</CardTitle>
          </CardHeader>
          <CardContent className=\"space-y-4\">
            <div>
              <label className=\"text-sm font-medium mb-2 block\">Agent Type</label>
              <Select value={selectedAgent} onValueChange={(value) => setSelectedAgent(value as AgentType)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {getAllAgentTypes().map(type => (
                    <SelectItem key={type} value={type}>
                      {type.replace('-', ' ').replace(/\\b\\w/g, l => l.toUpperCase())}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className=\"text-sm font-medium mb-2 block\">LLM Provider</label>
              <Select value={provider} onValueChange={setProvider}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value=\"openai\">OpenAI</SelectItem>
                  <SelectItem value=\"anthropic\">Anthropic</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className=\"text-sm font-medium mb-2 block\">Test Prompt</label>
              <Textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder=\"Enter your test prompt...\"
                rows={4}
              />
            </div>

            <Button
              onClick={testAgent}
              disabled={loading || !prompt.trim()}
              className=\"w-full\"
            >
              {loading ? 'Testing Agent...' : 'Test Agent'}
            </Button>
          </CardContent>
        </Card>

        {/* Agent Info */}
        <Card>
          <CardHeader>
            <CardTitle>Agent Information</CardTitle>
          </CardHeader>
          <CardContent>
            {(() => {
              const agentInfo = getAgentPrompt(selectedAgent);
              return (
                <div className=\"space-y-4\">
                  <div>
                    <h4 className=\"font-medium mb-2\">Specialization</h4>
                    <Badge variant=\"outline\">{selectedAgent}</Badge>
                  </div>

                  <div>
                    <h4 className=\"font-medium mb-2\">Default Model</h4>
                    <code className=\"text-sm bg-muted px-2 py-1 rounded\">{agentInfo.model}</code>
                  </div>

                  <div>
                    <h4 className=\"font-medium mb-2\">Tools</h4>
                    <div className=\"flex flex-wrap gap-1\">
                      {agentInfo.tools.map(tool => (
                        <Badge key={tool} variant=\"secondary\" className=\"text-xs\">
                          {tool}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className=\"font-medium mb-2\">Temperature</h4>
                    <span className=\"text-sm\">{agentInfo.temperature}</span>
                  </div>

                  <div>
                    <h4 className=\"font-medium mb-2\">Max Tokens</h4>
                    <span className=\"text-sm\">{agentInfo.maxTokens}</span>
                  </div>
                </div>
              );
            })()}
          </CardContent>
        </Card>
      </div>

      {/* Execution Status */}
      {workflowStatus && (
        <Card>
          <CardHeader>
            <CardTitle>Execution Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className=\"grid grid-cols-2 md:grid-cols-4 gap-4 mb-4\">
              <div>
                <div className=\"text-sm text-muted-foreground\">Status</div>
                <Badge variant={workflowStatus.execution.status === 'completed' ? 'default' : 'secondary'}>
                  {workflowStatus.execution.status}
                </Badge>
              </div>
              <div>
                <div className=\"text-sm text-muted-foreground\">Progress</div>
                <div className=\"text-sm font-medium\">{Math.round(workflowStatus.stats?.progress || 0)}%</div>
              </div>
              <div>
                <div className=\"text-sm text-muted-foreground\">Execution Time</div>
                <div className=\"text-sm font-medium\">
                  {workflowStatus.execution.totalExecutionTime ?
                    `${workflowStatus.execution.totalExecutionTime}ms` :
                    'Running...'
                  }
                </div>
              </div>
              <div>
                <div className=\"text-sm text-muted-foreground\">Nodes</div>
                <div className=\"text-sm font-medium\">
                  {workflowStatus.stats?.completedNodes}/{workflowStatus.stats?.totalNodes}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Results */}
      {response && (
        <Card>
          <CardHeader>
            <CardTitle>Agent Response</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className=\"text-sm bg-muted p-4 rounded-lg overflow-auto max-h-96 whitespace-pre-wrap\">
              {response}
            </pre>
          </CardContent>
        </Card>
      )}

      {/* Instructions */}
      <Card>
        <CardHeader>
          <CardTitle>⚠️ Setup Instructions</CardTitle>
        </CardHeader>
        <CardContent className=\"space-y-2\">
          <p className=\"text-sm text-muted-foreground\">
            To test the agents, you need to set up your API keys:
          </p>
          <ol className=\"text-sm text-muted-foreground space-y-1 list-decimal list-inside\">
            <li>Copy <code>.env.example</code> to <code>.env.local</code></li>
            <li>Add your <code>OPENAI_API_KEY</code> and/or <code>ANTHROPIC_API_KEY</code></li>
            <li>Restart the development server</li>
            <li>Test an agent above!</li>
          </ol>
        </CardContent>
      </Card>
    </div>
  );
}