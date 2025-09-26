import { LLMProvider, LLMProviderFactory, CompletionOptions } from '../llm/providers';

export interface AgentConfig {
  id: string;
  name: string;
  type: AgentType;
  provider: string;
  model?: string;
  systemPrompt: string;
  tools: string[];
  temperature?: number;
  maxTokens?: number;
}

export enum AgentType {
  FRONTEND_DEVELOPER = 'frontend-developer',
  BACKEND_DEVELOPER = 'backend-developer',
  DEVOPS_ENGINEER = 'devops-engineer',
  QA_TESTER = 'qa-tester',
  UI_DESIGNER = 'ui-designer',
  CONTENT_CREATOR = 'content-creator'
}

export interface ExecutionContext {
  workflowId: string;
  nodeId: string;
  input: Record<string, any>;
  previousResults: Record<string, any>;
  metadata: Record<string, any>;
}

export interface AgentResult {
  success: boolean;
  output: any;
  metadata: Record<string, any>;
  executionTime: number;
  tokensUsed?: number;
  error?: string;
}

export class AgentExecutor {
  private llmProvider: LLMProvider;
  private config: AgentConfig;

  constructor(config: AgentConfig) {
    this.config = config;
    this.llmProvider = LLMProviderFactory.getProvider(config.provider);
  }

  async execute(context: ExecutionContext): Promise<AgentResult> {
    const startTime = Date.now();

    try {
      // Prepare the prompt with context
      const prompt = this.preparePrompt(context);

      // Execute with LLM
      const llmOptions: CompletionOptions = {
        temperature: this.config.temperature || 0.7,
        maxTokens: this.config.maxTokens || 2000,
        model: this.config.model,
        systemPrompt: this.config.systemPrompt
      };

      const response = await this.llmProvider.generateCompletion(prompt, llmOptions);

      // Process the response
      const output = this.processResponse(response, context);

      const executionTime = Date.now() - startTime;

      return {
        success: true,
        output,
        metadata: {
          agentType: this.config.type,
          provider: this.config.provider,
          model: this.config.model || 'default'
        },
        executionTime
      };

    } catch (error) {
      const executionTime = Date.now() - startTime;

      return {
        success: false,
        output: null,
        metadata: {
          agentType: this.config.type,
          provider: this.config.provider
        },
        executionTime,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  async *executeStream(context: ExecutionContext): AsyncIterable<Partial<AgentResult>> {
    const startTime = Date.now();

    try {
      const prompt = this.preparePrompt(context);

      const llmOptions: CompletionOptions = {
        temperature: this.config.temperature || 0.7,
        maxTokens: this.config.maxTokens || 2000,
        model: this.config.model,
        systemPrompt: this.config.systemPrompt
      };

      let fullResponse = '';

      for await (const chunk of this.llmProvider.generateStreamCompletion(prompt, llmOptions)) {
        fullResponse += chunk;

        yield {
          success: true,
          output: {
            partial: true,
            content: fullResponse,
            chunk
          },
          metadata: {
            agentType: this.config.type,
            provider: this.config.provider,
            streaming: true
          },
          executionTime: Date.now() - startTime
        };
      }

      // Final result
      const finalOutput = this.processResponse(fullResponse, context);

      yield {
        success: true,
        output: finalOutput,
        metadata: {
          agentType: this.config.type,
          provider: this.config.provider,
          streaming: false
        },
        executionTime: Date.now() - startTime
      };

    } catch (error) {
      yield {
        success: false,
        output: null,
        metadata: {
          agentType: this.config.type,
          provider: this.config.provider
        },
        executionTime: Date.now() - startTime,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  private preparePrompt(context: ExecutionContext): string {
    const { input, previousResults, metadata } = context;

    let prompt = `Task Context:\n`;
    prompt += `- Workflow ID: ${context.workflowId}\n`;
    prompt += `- Node ID: ${context.nodeId}\n`;
    prompt += `- Agent Type: ${this.config.type}\n\n`;

    if (Object.keys(input).length > 0) {
      prompt += `Input Data:\n${JSON.stringify(input, null, 2)}\n\n`;
    }

    if (Object.keys(previousResults).length > 0) {
      prompt += `Previous Agent Results:\n${JSON.stringify(previousResults, null, 2)}\n\n`;
    }

    if (Object.keys(metadata).length > 0) {
      prompt += `Additional Context:\n${JSON.stringify(metadata, null, 2)}\n\n`;
    }

    prompt += `Please analyze the above context and provide your response as a ${this.config.type}.`;

    return prompt;
  }

  private processResponse(response: string, context: ExecutionContext): any {
    // Try to parse JSON response, fallback to plain text
    try {
      return JSON.parse(response);
    } catch {
      return {
        type: 'text',
        content: response.trim(),
        agentType: this.config.type
      };
    }
  }

  getConfig(): AgentConfig {
    return { ...this.config };
  }
}

export class WorkflowExecutor {
  private agents = new Map<string, AgentExecutor>();

  registerAgent(agent: AgentExecutor): void {
    this.agents.set(agent.getConfig().id, agent);
  }

  async executeNode(
    agentId: string,
    context: ExecutionContext
  ): Promise<AgentResult> {
    const agent = this.agents.get(agentId);

    if (!agent) {
      throw new Error(`Agent not found: ${agentId}`);
    }

    return await agent.execute(context);
  }

  async *executeNodeStream(
    agentId: string,
    context: ExecutionContext
  ): AsyncIterable<Partial<AgentResult>> {
    const agent = this.agents.get(agentId);

    if (!agent) {
      throw new Error(`Agent not found: ${agentId}`);
    }

    yield* agent.executeStream(context);
  }

  getRegisteredAgents(): AgentConfig[] {
    return Array.from(this.agents.values()).map(agent => agent.getConfig());
  }
}