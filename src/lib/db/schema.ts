import { pgTable, text, uuid, timestamp, jsonb, boolean, integer, varchar } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name'),
  email: text('email').notNull().unique(),
  image: text('image'),
  role: varchar('role', { length: 50 }).default('user'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const teams = pgTable('teams', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(),
  description: text('description'),
  ownerId: uuid('owner_id').references(() => users.id),
  settings: jsonb('settings'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const teamMembers = pgTable('team_members', {
  id: uuid('id').defaultRandom().primaryKey(),
  teamId: uuid('team_id').references(() => teams.id),
  userId: uuid('user_id').references(() => users.id),
  role: varchar('role', { length: 50 }).default('member'),
  permissions: jsonb('permissions'),
  joinedAt: timestamp('joined_at').defaultNow(),
});

export const agents = pgTable('agents', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(),
  description: text('description'),
  type: varchar('type', { length: 100 }).notNull(), // 'frontend', 'backend', 'devops', 'qa', etc.
  category: varchar('category', { length: 100 }).notNull(), // 'engineering', 'design', 'marketing'
  config: jsonb('config').notNull(), // Agent configuration and capabilities
  isActive: boolean('is_active').default(true),
  version: varchar('version', { length: 20 }).default('1.0.0'),
  tags: text('tags').array(),
  createdBy: uuid('created_by').references(() => users.id),
  teamId: uuid('team_id').references(() => teams.id),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const workflows = pgTable('workflows', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(),
  description: text('description'),
  flowData: jsonb('flow_data').notNull(), // ReactFlow data structure
  status: varchar('status', { length: 50 }).default('draft'), // draft, active, paused, archived
  triggerType: varchar('trigger_type', { length: 50 }).default('manual'), // manual, scheduled, webhook
  triggerConfig: jsonb('trigger_config'),
  isTemplate: boolean('is_template').default(false),
  teamId: uuid('team_id').references(() => teams.id),
  createdBy: uuid('created_by').references(() => users.id),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const workflowExecutions = pgTable('workflow_executions', {
  id: uuid('id').defaultRandom().primaryKey(),
  workflowId: uuid('workflow_id').references(() => workflows.id),
  status: varchar('status', { length: 50 }).default('running'), // running, completed, failed, cancelled
  startedAt: timestamp('started_at').defaultNow(),
  completedAt: timestamp('completed_at'),
  duration: integer('duration'), // in milliseconds
  logs: jsonb('logs').array(),
  results: jsonb('results'),
  triggeredBy: uuid('triggered_by').references(() => users.id),
  metadata: jsonb('metadata'),
});

export const nodeExecutions = pgTable('node_executions', {
  id: uuid('id').defaultRandom().primaryKey(),
  executionId: uuid('execution_id').references(() => workflowExecutions.id),
  nodeId: text('node_id').notNull(),
  agentId: uuid('agent_id').references(() => agents.id),
  status: varchar('status', { length: 50 }).default('pending'), // pending, running, completed, failed
  startedAt: timestamp('started_at'),
  completedAt: timestamp('completed_at'),
  duration: integer('duration'),
  input: jsonb('input'),
  output: jsonb('output'),
  logs: text('logs').array(),
  error: text('error'),
});

export const integrations = pgTable('integrations', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(),
  type: varchar('type', { length: 100 }).notNull(), // 'github', 'gitlab', 'jira', 'slack', etc.
  config: jsonb('config').notNull(), // API keys, endpoints, etc.
  isActive: boolean('is_active').default(true),
  teamId: uuid('team_id').references(() => teams.id),
  createdBy: uuid('created_by').references(() => users.id),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const projects = pgTable('projects', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(),
  description: text('description'),
  repository: text('repository'), // Git repository URL
  branch: text('branch').default('main'),
  status: varchar('status', { length: 50 }).default('active'), // active, archived, maintenance
  framework: varchar('framework', { length: 50 }), // 'react', 'vue', 'angular', etc.
  language: varchar('language', { length: 50 }), // 'typescript', 'javascript', 'python'
  teamId: uuid('team_id').references(() => teams.id),
  createdBy: uuid('created_by').references(() => users.id),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const sprints = pgTable('sprints', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(),
  description: text('description'),
  projectId: uuid('project_id').references(() => projects.id),
  startDate: timestamp('start_date'),
  endDate: timestamp('end_date'),
  duration: integer('duration').default(6), // 6-day sprint methodology
  status: varchar('status', { length: 50 }).default('planning'), // planning, active, completed
  goals: text('goals').array(),
  teamId: uuid('team_id').references(() => teams.id),
  createdBy: uuid('created_by').references(() => users.id),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const tasks = pgTable('tasks', {
  id: uuid('id').defaultRandom().primaryKey(),
  title: text('title').notNull(),
  description: text('description'),
  type: varchar('type', { length: 50 }).notNull(), // 'feature', 'bug', 'refactor', 'test'
  priority: varchar('priority', { length: 20 }).default('medium'), // low, medium, high, urgent
  status: varchar('status', { length: 50 }).default('todo'), // todo, in_progress, review, done
  assignedAgentId: uuid('assigned_agent_id').references(() => agents.id),
  assignedUserId: uuid('assigned_user_id').references(() => users.id),
  sprintId: uuid('sprint_id').references(() => sprints.id),
  projectId: uuid('project_id').references(() => projects.id),
  estimatedHours: integer('estimated_hours'),
  actualHours: integer('actual_hours'),
  dependencies: uuid('dependencies').array(),
  labels: text('labels').array(),
  createdBy: uuid('created_by').references(() => users.id),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Export types for use in the application
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Team = typeof teams.$inferSelect;
export type NewTeam = typeof teams.$inferInsert;
export type Agent = typeof agents.$inferSelect;
export type NewAgent = typeof agents.$inferInsert;
export type Workflow = typeof workflows.$inferSelect;
export type NewWorkflow = typeof workflows.$inferInsert;
export type WorkflowExecution = typeof workflowExecutions.$inferSelect;
export type NewWorkflowExecution = typeof workflowExecutions.$inferInsert;
export type Project = typeof projects.$inferSelect;
export type NewProject = typeof projects.$inferInsert;
export type Sprint = typeof sprints.$inferSelect;
export type NewSprint = typeof sprints.$inferInsert;
export type Task = typeof tasks.$inferSelect;
export type NewTask = typeof tasks.$inferInsert;