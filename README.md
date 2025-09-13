# Dev Agent Studio 🚀

A low-code visual platform for managing software development workflows with AI agents. Built with Next.js, React Flow, and modern web technologies using Bun as the package manager and runtime.

## 🎯 Overview

Dev Agent Studio is an n8n-style visual workflow builder specifically designed for software development teams. It enables rapid prototyping and automation using specialized AI agents for different aspects of development including frontend, backend, QA, DevOps, design, and marketing.

## ✨ Key Features

- **🎨 Visual Workflow Builder**: Drag-and-drop interface for creating development workflows
- **🤖 Specialized AI Agents**: Pre-built agents for different development roles
- **⚡ Real-time Execution**: Live monitoring and collaboration features  
- **🔄 6-Day Sprint Methodology**: Rapid prototyping framework
- **🔗 Dev Tool Integrations**: GitHub, GitLab, Jira, Slack, Vercel, and more
- **👥 Team Collaboration**: Multi-user workflows and real-time updates

## 🏗️ Architecture

### Tech Stack
- **Frontend**: Next.js 14 with App Router, React 18, TypeScript
- **UI Components**: Shadcn/ui, Radix UI, Tailwind CSS
- **Workflow Engine**: ReactFlow for visual editing
- **State Management**: Zustand for client-side state
- **Database**: PostgreSQL with Drizzle ORM
- **Real-time**: Socket.io for live collaboration
- **Package Manager**: Bun (faster than npm/yarn)
- **Authentication**: NextAuth.js
- **Deployment**: Vercel/Railway optimized

### Project Structure
```
src/
├── app/                    # Next.js app router pages
│   ├── demo/              # Demo showcase page
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Homepage
├── components/
│   ├── ui/                # Reusable UI components (shadcn/ui)
│   └── workflow/          # Workflow-specific components
│       ├── WorkflowEditor.tsx
│       ├── WorkflowToolbar.tsx
│       ├── NodePanel.tsx
│       ├── ExecutionPanel.tsx
│       └── nodes/         # Custom node types
├── lib/
│   ├── db/                # Database schema and connection
│   └── utils.ts           # Utility functions
├── store/                 # Zustand stores
│   ├── agents.ts          # Agent management
│   └── workflow.ts        # Workflow state
└── types/                 # TypeScript definitions
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- Bun package manager
- PostgreSQL database (optional for demo)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/dev-agent-studio.git
   cd dev-agent-studio
   ```

2. **Install Bun (if not already installed)**
   ```bash
   curl -fsSL https://bun.sh/install | bash
   ```

3. **Install dependencies**
   ```bash
   bun install
   ```

4. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   # Edit .env.local with your configuration
   ```

5. **Start development server**
   ```bash
   bun run dev
   ```

6. **Visit the application**
   - Homepage: http://localhost:3000
   - Live Demo: http://localhost:3000/demo

## 🎮 Demo Features

The demo showcases a complete software development workflow:

### Pre-configured Agents
- **🎨 Frontend Developer**: React/Vue/Angular development
- **⚙️ Backend Developer**: API development, databases
- **🧪 QA Tester**: Automated testing, bug reporting  
- **🚀 DevOps Engineer**: CI/CD, deployment, infrastructure
- **🎭 UI Designer**: Interface design, prototyping
- **📝 Content Creator**: Marketing content, documentation

### Sample Workflow
1. **Sprint Trigger**: Manual or scheduled workflow start
2. **Parallel Development**: Frontend and Backend development
3. **Quality Assurance**: Automated testing phase
4. **Deployment**: Automated deployment to staging/production

## 🔧 Development

### Database Setup (Optional)
```bash
# Generate migrations
bun run db:generate

# Apply migrations  
bun run db:migrate

# Open database studio
bun run db:studio
```

### Available Scripts
- `bun run dev` - Start development server
- `bun run build` - Build for production
- `bun run start` - Start production server
- `bun run lint` - Run ESLint
- `bun run db:generate` - Generate database migrations
- `bun run db:migrate` - Apply database migrations

## 🎨 Customization

### Adding New Agents
1. Define agent type in `src/types/index.ts`
2. Add agent configuration in `src/store/agents.ts`
3. Create custom node component in `src/components/workflow/nodes/`
4. Register node type in `WorkflowEditor.tsx`

### Workflow Templates
The system supports workflow templates for common development patterns:
- **Feature Development**: Full-stack feature implementation
- **Bug Fix Workflow**: Issue investigation and resolution
- **Release Pipeline**: Automated testing and deployment
- **Code Review Process**: Automated code analysis and review

## 🔌 Integrations

### Supported Platforms
- **Version Control**: GitHub, GitLab, Bitbucket
- **Project Management**: Jira, Linear, Asana
- **Communication**: Slack, Discord, Microsoft Teams
- **Deployment**: Vercel, Netlify, Railway, AWS
- **Monitoring**: Sentry, LogRocket, DataDog

### AI Models
- **OpenAI**: GPT-4, GPT-3.5 for general development tasks
- **Anthropic**: Claude for complex reasoning and analysis
- **Specialized Models**: Code-specific models for different languages

## 🚢 6-Day Sprint Methodology

Based on research from leading development studios:

### Sprint Phases
1. **Day 1-2**: Requirements analysis, architecture planning
2. **Day 3-4**: Core feature development (parallel workstreams)
3. **Day 5**: Integration, testing, and polish
4. **Day 6**: Deployment, monitoring, and iteration planning

### Agent Collaboration
- **Proactive Triggering**: Agents automatically start based on dependencies
- **Knowledge Sharing**: Agents share context and learnings
- **Quality Gates**: Automated checks between phases
- **Continuous Integration**: Real-time feedback loops

## 📊 Monitoring & Analytics

### Execution Tracking
- Real-time workflow status
- Individual agent performance metrics
- Resource usage and optimization suggestions
- Error tracking and debugging tools

### Team Analytics  
- Sprint velocity and completion rates
- Agent utilization and effectiveness
- Bottleneck identification and resolution
- Quality metrics and improvement suggestions

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Inspired by n8n's visual workflow approach
- Built with the incredible Next.js and React ecosystem
- Powered by Bun for blazing fast development experience
- UI components from the amazing shadcn/ui library

---

**Built with ❤️ for the future of software development**