import React from 'react'
import { WhereIsTheLink } from '@/components/WhereIsTheLink'
import { WhereIsTheLinkDialog } from '@/components/WhereIsTheLinkDialog'
import { WhereIsTheLinkWidget } from '@/components/WhereIsTheLinkWidget'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Search, Link, ExternalLink, BookOpen } from 'lucide-react'

export default function WhereIsTheLinkPage() {
  return (
    <div className="min-h-screen bg-bg-primary text-text-primary">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4 text-terminal-green terminal-glow font-mono">
            Where Is The Link?
          </h1>
          <p className="text-text-secondary text-lg max-w-2xl mx-auto">
            A comprehensive link discovery and navigation system. Multiple UI variants to help users find and navigate to any link in your application.
          </p>
        </div>

        <div className="grid gap-8 lg:gap-12">
          {/* Demo Navigation Links */}
          <Card className="agent-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-terminal-blue">
                <Link className="w-5 h-5" />
                Demo Navigation Links
              </CardTitle>
              <CardDescription>
                These links are used for demonstration purposes
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-4">
                <Button variant="outline" asChild>
                  <a href="/dashboard">Dashboard</a>
                </Button>
                <Button variant="outline" asChild>
                  <a href="/review">Review System</a>
                </Button>
                <Button variant="outline" asChild>
                  <a href="/api" target="_blank" rel="noopener noreferrer">
                    API Docs <ExternalLink className="w-3 h-3 ml-1" />
                  </a>
                </Button>
                <Button variant="outline" asChild>
                  <a href="https://github.com" target="_blank" rel="noopener noreferrer">
                    GitHub <ExternalLink className="w-3 h-3 ml-1" />
                  </a>
                </Button>
                <Button variant="outline" onClick={() => alert('Chat initiated!')}>
                  Start Chat
                </Button>
                <Button variant="outline" asChild>
                  <a href="#documentation">Documentation</a>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Main Component Demo */}
          <section>
            <h2 className="text-2xl font-semibold mb-6 text-terminal-green font-mono">
              Main Component
            </h2>
            <WhereIsTheLink />
          </section>

          <Separator className="bg-bg-surface-variant" />

          {/* Dialog Demo */}
          <section>
            <h2 className="text-2xl font-semibold mb-6 text-terminal-green font-mono">
              Dialog/Modal Version
            </h2>
            <Card className="agent-card">
              <CardHeader>
                <CardTitle>Dialog Component</CardTitle>
                <CardDescription>
                  Open link finder in a modal dialog - perfect for keyboard shortcuts (Cmd+K)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex gap-4">
                  <WhereIsTheLinkDialog />
                  <WhereIsTheLinkDialog 
                    trigger={
                      <Button variant="ghost" className="text-terminal-amber">
                        Custom Trigger
                      </Button>
                    }
                  />
                </div>
              </CardContent>
            </Card>
          </section>

          <Separator className="bg-bg-surface-variant" />

          {/* Widget Variants Demo */}
          <section>
            <h2 className="text-2xl font-semibold mb-6 text-terminal-green font-mono">
              Widget Variants
            </h2>
            
            <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-1">
              {/* Search Bar Widget */}
              <Card className="agent-card">
                <CardHeader>
                  <CardTitle className="text-lg">Search Bar Widget</CardTitle>
                  <CardDescription>
                    Full-featured search bar with dropdown results
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <WhereIsTheLinkWidget 
                    variant="search-bar" 
                    placeholder="Search for any link..."
                    maxResults={8}
                  />
                </CardContent>
              </Card>

              {/* Compact Widget */}
              <Card className="agent-card">
                <CardHeader>
                  <CardTitle className="text-lg">Compact Widget</CardTitle>
                  <CardDescription>
                    Space-saving button that opens a search dropdown
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <WhereIsTheLinkWidget 
                    variant="compact"
                    maxResults={6}
                  />
                </CardContent>
              </Card>

              {/* Dropdown Widget */}
              <Card className="agent-card">
                <CardHeader>
                  <CardTitle className="text-lg">Dropdown Widget</CardTitle>
                  <CardDescription>
                    Simple dropdown selection for quick navigation
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <WhereIsTheLinkWidget 
                    variant="dropdown"
                    placeholder="Select a destination..."
                  />
                </CardContent>
              </Card>
            </div>
          </section>

          <Separator className="bg-bg-surface-variant" />

          {/* Features Overview */}
          <section>
            <h2 className="text-2xl font-semibold mb-6 text-terminal-green font-mono">
              Features Overview
            </h2>
            
            <div className="grid gap-6 md:grid-cols-2">
              <Card className="agent-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-terminal-blue">
                    <Search className="w-5 h-5" />
                    Smart Search
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <p>• Real-time search across link titles, descriptions, and URLs</p>
                  <p>• Fuzzy matching for better user experience</p>
                  <p>• Keyboard navigation support (↑↓ Enter Esc)</p>
                  <p>• Auto-detection of page links and navigation elements</p>
                </CardContent>
              </Card>

              <Card className="agent-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-terminal-amber">
                    <Link className="w-5 h-5" />
                    Link Categories
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <p>• <span className="text-terminal-blue">Navigation:</span> Internal app pages</p>
                  <p>• <span className="text-terminal-amber">External:</span> Outside links</p>
                  <p>• <span className="text-terminal-green">Documentation:</span> Help & docs</p>
                  <p>• <span className="text-terminal-red">Action:</span> Buttons & triggers</p>
                </CardContent>
              </Card>

              <Card className="agent-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-terminal-green">
                    <BookOpen className="w-5 h-5" />
                    Usage Examples
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm font-mono">
                  <p>• Help desk / support component</p>
                  <p>• Command palette functionality</p>
                  <p>• Site-wide search feature</p>
                  <p>• Navigation assistance tool</p>
                </CardContent>
              </Card>

              <Card className="agent-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-terminal-red">
                    <ExternalLink className="w-5 h-5" />
                    Integration
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <p>• Drop-in React components</p>
                  <p>• Custom hook for advanced usage</p>
                  <p>• TypeScript support included</p>
                  <p>• Tailwind CSS styling</p>
                </CardContent>
              </Card>
            </div>
          </section>

          {/* Code Example */}
          <section id="documentation">
            <h2 className="text-2xl font-semibold mb-6 text-terminal-green font-mono">
              Quick Start
            </h2>
            
            <Card className="agent-card">
              <CardHeader>
                <CardTitle>Basic Usage</CardTitle>
                <CardDescription>
                  Import and use the components in your React application
                </CardDescription>
              </CardHeader>
              <CardContent>
                <pre className="bg-bg-primary p-4 rounded-lg border border-bg-surface-variant overflow-x-auto">
                  <code className="text-sm font-mono text-text-primary">{`import { WhereIsTheLink } from '@/components/WhereIsTheLink'
import { WhereIsTheLinkDialog } from '@/components/WhereIsTheLinkDialog'
import { WhereIsTheLinkWidget } from '@/components/WhereIsTheLinkWidget'

// Basic component
<WhereIsTheLink />

// As a dialog (great for Cmd+K)
<WhereIsTheLinkDialog />

// As a compact widget
<WhereIsTheLinkWidget variant="compact" />

// Custom hook usage
const { findLinks, navigateToLink } = useWhereIsTheLink()`}</code>
                </pre>
              </CardContent>
            </Card>
          </section>
        </div>
      </div>
    </div>
  )
}