import { create } from 'zustand'
import { Agent, AgentType, Department } from '@/types'
import { generateId } from '@/lib/utils'

interface AgentStore {
  agents: Agent[]
  selectedAgent: Agent | null
  
  // Actions
  setSelectedAgent: (agent: Agent | null) => void
  createAgent: (agent: Omit<Agent, 'id' | 'createdAt' | 'updatedAt'>) => Agent
  updateAgent: (id: string, updates: Partial<Agent>) => void
  deleteAgent: (id: string) => void
  getAgentsByDepartment: (department: Department) => Agent[]
  getAgentsByType: (type: AgentType) => Agent[]
  getAvailableAgents: () => Agent[]
}

const defaultAgents: Agent[] = [
  {
    id: 'frontend-dev-1',
    name: 'React Developer',
    type: 'frontend-developer',
    description: 'Specializes in React, Next.js, and modern frontend development',
    capabilities: [
      'React component development',
      'State management (Redux, Zustand)',
      'UI/UX implementation',
      'Performance optimization',
      'Testing (Jest, Cypress)'
    ],
    configuration: {
      frameworks: ['React', 'Next.js', 'TypeScript'],
      styling: ['Tailwind CSS', 'Styled Components'],
      testing: ['Jest', 'React Testing Library', 'Cypress']
    },
    status: 'active',
    department: 'engineering',
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: 'backend-dev-1',
    name: 'Node.js Developer',
    type: 'backend-developer',
    description: 'Expert in Node.js, APIs, and database design',
    capabilities: [
      'RESTful API development',
      'Database design and optimization',
      'Authentication and authorization',
      'Microservices architecture',
      'Performance monitoring'
    ],
    configuration: {
      runtime: 'Node.js',
      frameworks: ['Express', 'Fastify', 'NestJS'],
      databases: ['PostgreSQL', 'MongoDB', 'Redis'],
      testing: ['Jest', 'Supertest']
    },
    status: 'active',
    department: 'engineering',
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: 'devops-1',
    name: 'Cloud DevOps Engineer',
    type: 'devops-engineer',
    description: 'Manages CI/CD, infrastructure, and deployment pipelines',
    capabilities: [
      'CI/CD pipeline setup',
      'Container orchestration',
      'Infrastructure as code',
      'Monitoring and alerting',
      'Security best practices'
    ],
    configuration: {
      cloud: ['AWS', 'GCP', 'Azure'],
      containers: ['Docker', 'Kubernetes'],
      cicd: ['GitHub Actions', 'Jenkins', 'GitLab CI'],
      monitoring: ['Prometheus', 'Grafana', 'DataDog']
    },
    status: 'active',
    department: 'devops',
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: 'qa-tester-1',
    name: 'QA Automation Engineer',
    type: 'qa-tester',
    description: 'Automated testing and quality assurance specialist',
    capabilities: [
      'Test automation',
      'Manual testing',
      'Performance testing',
      'Security testing',
      'Test strategy development'
    ],
    configuration: {
      automation: ['Selenium', 'Playwright', 'Cypress'],
      performance: ['JMeter', 'K6', 'Artillery'],
      security: ['OWASP ZAP', 'Burp Suite'],
      reporting: ['Allure', 'TestRail']
    },
    status: 'active',
    department: 'qa',
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: 'product-manager-1',
    name: 'Product Strategy Manager',
    type: 'product-manager',
    description: 'Product strategy, roadmap planning, and stakeholder management',
    capabilities: [
      'Product roadmap creation',
      'User story writing',
      'Stakeholder communication',
      'Market analysis',
      'Feature prioritization'
    ],
    configuration: {
      tools: ['Jira', 'Linear', 'Notion', 'Miro'],
      frameworks: ['SCRUM', 'Kanban', 'OKRs'],
      analytics: ['Mixpanel', 'Amplitude', 'Google Analytics']
    },
    status: 'active',
    department: 'product',
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: 'designer-1',
    name: 'UI/UX Designer',
    type: 'designer',
    description: 'User experience design and interface design specialist',
    capabilities: [
      'User research',
      'Wireframing and prototyping',
      'Visual design',
      'Design system creation',
      'Usability testing'
    ],
    configuration: {
      tools: ['Figma', 'Sketch', 'Adobe XD'],
      prototyping: ['Framer', 'Principle', 'InVision'],
      research: ['Maze', 'UserTesting', 'Hotjar']
    },
    status: 'active',
    department: 'design',
    createdAt: new Date(),
    updatedAt: new Date()
  }
]

export const useAgentStore = create<AgentStore>()((set, get) => ({
  agents: defaultAgents,
  selectedAgent: null,
  
  setSelectedAgent: (agent) => set({ selectedAgent: agent }),
  
  createAgent: (agentData) => {
    const agent: Agent = {
      ...agentData,
      id: generateId(),
      createdAt: new Date(),
      updatedAt: new Date()
    }
    
    set(state => ({
      agents: [...state.agents, agent]
    }))
    
    return agent
  },
  
  updateAgent: (id, updates) => {
    set(state => ({
      agents: state.agents.map(agent => 
        agent.id === id 
          ? { ...agent, ...updates, updatedAt: new Date() }
          : agent
      ),
      selectedAgent: state.selectedAgent?.id === id 
        ? { ...state.selectedAgent, ...updates, updatedAt: new Date() }
        : state.selectedAgent
    }))
  },
  
  deleteAgent: (id) => {
    set(state => ({
      agents: state.agents.filter(agent => agent.id !== id),
      selectedAgent: state.selectedAgent?.id === id ? null : state.selectedAgent
    }))
  },
  
  getAgentsByDepartment: (department) => {
    return get().agents.filter(agent => agent.department === department)
  },
  
  getAgentsByType: (type) => {
    return get().agents.filter(agent => agent.type === type)
  },
  
  getAvailableAgents: () => {
    return get().agents.filter(agent => agent.status === 'active')
  }
}))

// Selector hooks for performance
export const useAgents = () => useAgentStore(state => state.agents)
export const useSelectedAgent = () => useAgentStore(state => state.selectedAgent)
export const useAgentActions = () => useAgentStore(state => ({
  setSelectedAgent: state.setSelectedAgent,
  createAgent: state.createAgent,
  updateAgent: state.updateAgent,
  deleteAgent: state.deleteAgent,
  getAgentsByDepartment: state.getAgentsByDepartment,
  getAgentsByType: state.getAgentsByType,
  getAvailableAgents: state.getAvailableAgents
}))