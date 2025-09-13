import { create } from 'zustand';
import { AgentType } from '@/types';

interface AgentsStore {
  agents: AgentType[];
  selectedAgent: AgentType | null;
  searchQuery: string;
  selectedCategory: string;
  
  // Actions
  setAgents: (agents: AgentType[]) => void;
  setSelectedAgent: (agent: AgentType | null) => void;
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (category: string) => void;
  
  // Filtered agents
  getFilteredAgents: () => AgentType[];
  
  // Agent management
  createAgent: (agent: Omit<AgentType, 'id'>) => Promise<void>;
  updateAgent: (id: string, agent: Partial<AgentType>) => Promise<void>;
  deleteAgent: (id: string) => Promise<void>;
  
  // Load agents
  loadAgents: () => Promise<void>;
}

// Predefined software development agents
const defaultAgents: AgentType[] = [
  // Engineering Agents
  {
    id: 'frontend-developer',
    name: 'Frontend Developer',
    description: 'Builds user interfaces with React, Vue, or Angular',
    category: 'engineering',
    type: 'frontend',
    icon: '🎨',
    color: '#3B82F6',
    capabilities: [
      'Component development',
      'Responsive design',
      'State management',
      'API integration',
      'Testing (Jest, Cypress)',
      'Performance optimization'
    ],
    inputs: [
      { key: 'requirements', label: 'Requirements', type: 'text', required: true, description: 'Feature requirements and specifications' },
      { key: 'design', label: 'Design Files', type: 'file', required: false, description: 'Figma, Sketch, or image files' },
      { key: 'framework', label: 'Framework', type: 'text', required: true, defaultValue: 'React' },
      { key: 'styling', label: 'Styling Approach', type: 'text', required: false, defaultValue: 'Tailwind CSS' }
    ],
    outputs: [
      { key: 'components', label: 'Components', type: 'file', description: 'Generated component files' },
      { key: 'tests', label: 'Tests', type: 'file', description: 'Component tests' },
      { key: 'documentation', label: 'Documentation', type: 'text', description: 'Component documentation' }
    ],
    config: {
      model: 'claude-3-sonnet',
      temperature: 0.2,
      maxTokens: 4000,
      tools: ['code-generation', 'component-analysis', 'testing'],
      integrations: ['github', 'figma', 'vercel']
    }
  },
  {
    id: 'backend-developer',
    name: 'Backend Developer',
    description: 'Creates APIs, databases, and server-side logic',
    category: 'engineering',
    type: 'backend',
    icon: '⚙️',
    color: '#10B981',
    capabilities: [
      'API development',
      'Database design',
      'Authentication',
      'Performance optimization',
      'Security implementation',
      'Microservices architecture'
    ],
    inputs: [
      { key: 'requirements', label: 'Requirements', type: 'text', required: true },
      { key: 'database', label: 'Database Type', type: 'text', required: true, defaultValue: 'PostgreSQL' },
      { key: 'framework', label: 'Framework', type: 'text', required: true, defaultValue: 'Node.js/Express' },
      { key: 'authentication', label: 'Auth Requirements', type: 'text', required: false }
    ],
    outputs: [
      { key: 'api', label: 'API Code', type: 'file', description: 'API implementation files' },
      { key: 'schema', label: 'Database Schema', type: 'file', description: 'Database migration files' },
      { key: 'tests', label: 'API Tests', type: 'file', description: 'Integration and unit tests' }
    ],
    config: {
      model: 'claude-3-sonnet',
      temperature: 0.1,
      maxTokens: 4000,
      tools: ['code-generation', 'database-design', 'api-testing'],
      integrations: ['github', 'postgresql', 'docker']
    }
  },
  {
    id: 'devops-engineer',
    name: 'DevOps Engineer',
    description: 'Handles deployment, CI/CD, and infrastructure',
    category: 'devops',
    type: 'infrastructure',
    icon: '🚀',
    color: '#F59E0B',
    capabilities: [
      'CI/CD pipelines',
      'Docker containerization',
      'Cloud deployment',
      'Monitoring setup',
      'Security scanning',
      'Infrastructure as Code'
    ],
    inputs: [
      { key: 'repository', label: 'Repository URL', type: 'text', required: true },
      { key: 'platform', label: 'Deployment Platform', type: 'text', required: true, defaultValue: 'Vercel' },
      { key: 'environment', label: 'Environment Config', type: 'json', required: false },
      { key: 'domains', label: 'Custom Domains', type: 'array', required: false }
    ],
    outputs: [
      { key: 'pipeline', label: 'CI/CD Config', type: 'file', description: 'GitHub Actions or similar' },
      { key: 'dockerfile', label: 'Dockerfile', type: 'file', description: 'Container configuration' },
      { key: 'deployment', label: 'Deployment Scripts', type: 'file', description: 'Deployment automation' }
    ],
    config: {
      model: 'claude-3-sonnet',
      temperature: 0.1,
      maxTokens: 3000,
      tools: ['infrastructure', 'deployment', 'monitoring'],
      integrations: ['github', 'vercel', 'docker', 'aws']
    }
  },
  // QA Agents
  {
    id: 'qa-tester',
    name: 'QA Tester',
    description: 'Automated testing and quality assurance',
    category: 'qa',
    type: 'testing',
    icon: '🧪',
    color: '#8B5CF6',
    capabilities: [
      'Test case generation',
      'Automated testing',
      'Bug reporting',
      'Performance testing',
      'Accessibility testing',
      'Cross-browser testing'
    ],
    inputs: [
      { key: 'application_url', label: 'Application URL', type: 'text', required: true },
      { key: 'test_scenarios', label: 'Test Scenarios', type: 'text', required: true },
      { key: 'browsers', label: 'Target Browsers', type: 'array', required: false, defaultValue: ['Chrome', 'Firefox', 'Safari'] },
      { key: 'devices', label: 'Target Devices', type: 'array', required: false }
    ],
    outputs: [
      { key: 'test_cases', label: 'Test Cases', type: 'file', description: 'Generated test cases' },
      { key: 'automated_tests', label: 'Automated Tests', type: 'file', description: 'Cypress/Playwright tests' },
      { key: 'bug_report', label: 'Bug Report', type: 'file', description: 'Detailed bug findings' }
    ],
    config: {
      model: 'claude-3-sonnet',
      temperature: 0.2,
      maxTokens: 3000,
      tools: ['test-automation', 'bug-detection', 'performance-analysis'],
      integrations: ['cypress', 'playwright', 'jira']
    }
  },
  // Design Agents
  {
    id: 'ui-designer',
    name: 'UI Designer',
    description: 'Creates user interface designs and prototypes',
    category: 'design',
    type: 'ui-design',
    icon: '🎭',
    color: '#EC4899',
    capabilities: [
      'UI mockup generation',
      'Component design',
      'Design system creation',
      'Responsive design',
      'Accessibility compliance',
      'Style guide generation'
    ],
    inputs: [
      { key: 'requirements', label: 'Design Requirements', type: 'text', required: true },
      { key: 'brand_colors', label: 'Brand Colors', type: 'array', required: false },
      { key: 'target_audience', label: 'Target Audience', type: 'text', required: false },
      { key: 'style_preference', label: 'Style Preference', type: 'text', required: false, defaultValue: 'Modern & Clean' }
    ],
    outputs: [
      { key: 'mockups', label: 'UI Mockups', type: 'file', description: 'Generated design files' },
      { key: 'components', label: 'Component Library', type: 'file', description: 'Reusable components' },
      { key: 'style_guide', label: 'Style Guide', type: 'file', description: 'Design system documentation' }
    ],
    config: {
      model: 'claude-3-sonnet',
      temperature: 0.4,
      maxTokens: 3000,
      tools: ['design-generation', 'color-analysis', 'typography'],
      integrations: ['figma', 'adobe-creative']
    }
  },
  // Marketing Agents
  {
    id: 'content-creator',
    name: 'Content Creator',
    description: 'Generates marketing content and copy',
    category: 'marketing',
    type: 'content',
    icon: '📝',
    color: '#F97316',
    capabilities: [
      'Copy writing',
      'Blog post creation',
      'Social media content',
      'Email campaigns',
      'SEO optimization',
      'Product descriptions'
    ],
    inputs: [
      { key: 'product_info', label: 'Product Information', type: 'text', required: true },
      { key: 'target_audience', label: 'Target Audience', type: 'text', required: true },
      { key: 'content_type', label: 'Content Type', type: 'text', required: true, defaultValue: 'Blog Post' },
      { key: 'keywords', label: 'SEO Keywords', type: 'array', required: false }
    ],
    outputs: [
      { key: 'content', label: 'Generated Content', type: 'text', description: 'Marketing content' },
      { key: 'social_posts', label: 'Social Media Posts', type: 'array', description: 'Platform-specific posts' },
      { key: 'seo_analysis', label: 'SEO Analysis', type: 'text', description: 'SEO recommendations' }
    ],
    config: {
      model: 'claude-3-sonnet',
      temperature: 0.7,
      maxTokens: 4000,
      tools: ['content-generation', 'seo-analysis', 'social-media'],
      integrations: ['google-analytics', 'social-platforms']
    }
  }
];

export const useAgentsStore = create<AgentsStore>((set, get) => ({
  agents: defaultAgents,
  selectedAgent: null,
  searchQuery: '',
  selectedCategory: 'all',
  
  setAgents: (agents) => set({ agents }),
  setSelectedAgent: (agent) => set({ selectedAgent: agent }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  setSelectedCategory: (category) => set({ selectedCategory: category }),
  
  getFilteredAgents: () => {
    const { agents, searchQuery, selectedCategory } = get();
    
    let filtered = agents;
    
    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(agent => agent.category === selectedCategory);
    }
    
    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(agent =>
        agent.name.toLowerCase().includes(query) ||
        agent.description.toLowerCase().includes(query) ||
        agent.capabilities.some(cap => cap.toLowerCase().includes(query))
      );
    }
    
    return filtered;
  },
  
  createAgent: async (agentData) => {
    try {
      const response = await fetch('/api/agents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(agentData),
      });
      
      const newAgent = await response.json();
      set({ agents: [...get().agents, newAgent] });
    } catch (error) {
      console.error('Failed to create agent:', error);
    }
  },
  
  updateAgent: async (id, agentData) => {
    try {
      const response = await fetch(`/api/agents/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(agentData),
      });
      
      const updatedAgent = await response.json();
      set({
        agents: get().agents.map(agent =>
          agent.id === id ? updatedAgent : agent
        ),
      });
    } catch (error) {
      console.error('Failed to update agent:', error);
    }
  },
  
  deleteAgent: async (id) => {
    try {
      await fetch(`/api/agents/${id}`, { method: 'DELETE' });
      set({
        agents: get().agents.filter(agent => agent.id !== id),
      });
    } catch (error) {
      console.error('Failed to delete agent:', error);
    }
  },
  
  loadAgents: async () => {
    try {
      const response = await fetch('/api/agents');
      const agents = await response.json();
      set({ agents });
    } catch (error) {
      console.error('Failed to load agents:', error);
      // Fallback to default agents if API fails
      set({ agents: defaultAgents });
    }
  },
}));