'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Zap, Users, GitBranch, Activity, Rocket, Code } from 'lucide-react';
import Link from 'next/link';

export default function HomePage() {
  const features = [
    {
      icon: <Zap className="h-8 w-8" />,
      title: 'Visual Workflow Builder',
      description: 'Design development workflows with an intuitive drag-and-drop interface, just like n8n but for software development.',
    },
    {
      icon: <Users className="h-8 w-8" />,
      title: 'Specialized AI Agents',
      description: 'Pre-built agents for Frontend, Backend, QA, DevOps, Design, and Marketing teams with domain expertise.',
    },
    {
      icon: <GitBranch className="h-8 w-8" />,
      title: '6-Day Sprint Methodology',
      description: 'Rapid prototyping framework for shipping MVPs and validating ideas quickly with automated workflows.',
    },
    {
      icon: <Activity className="h-8 w-8" />,
      title: 'Real-time Monitoring',
      description: 'Live execution tracking, logs, and collaboration features for distributed development teams.',
    },
    {
      icon: <Code className="h-8 w-8" />,
      title: 'Dev Tool Integrations',
      description: 'Native integration with GitHub, GitLab, Jira, Slack, Vercel, and other development tools.',
    },
    {
      icon: <Rocket className="h-8 w-8" />,
      title: 'Rapid Deployment',
      description: 'Automated CI/CD pipelines and deployment workflows for fast iteration and delivery.',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Hero Section */}
      <div className="container mx-auto px-6 py-12">
        <div className="text-center mb-16">
          <div className="flex items-center justify-center mb-6">
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-4 rounded-2xl shadow-lg">
              <Zap className="h-12 w-12 text-white" />
            </div>
          </div>
          <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-6">
            Dev Agent Studio
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            A low-code visual platform for managing software development workflows with AI agents.
            Build, deploy, and manage development processes like never before.
          </p>
          <div className="flex gap-4 justify-center">
            <Link href="/demo">
              <Button size="lg" className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
                <Rocket className="mr-2 h-5 w-5" />
                Try Live Demo
              </Button>
            </Link>
            <Button variant="outline" size="lg">
              <GitBranch className="mr-2 h-5 w-5" />
              View on GitHub
            </Button>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          {features.map((feature, index) => (
            <Card key={index} className="hover:shadow-lg transition-shadow border-0 bg-white/60 backdrop-blur-sm">
              <CardHeader>
                <div className="text-blue-600 mb-2">{feature.icon}</div>
                <CardTitle className="text-xl">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-gray-600">
                  {feature.description}
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* CTA Section */}
        <div className="text-center bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-12 text-white">
          <h2 className="text-3xl font-bold mb-4">Ready to Transform Your Development Process?</h2>
          <p className="text-lg mb-8 opacity-90">
            Join the future of software development with AI-powered workflow automation.
          </p>
          <div className="flex gap-4 justify-center">
            <Link href="/demo">
              <Button size="lg" variant="secondary">
                <Activity className="mr-2 h-5 w-5" />
                Explore Demo
              </Button>
            </Link>
            <Button size="lg" variant="outline" className="text-white border-white hover:bg-white hover:text-blue-600">
              Get Started Free
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}