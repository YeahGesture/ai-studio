'use client'

import React, { useState, useEffect } from 'react'
import { Search, Link, HelpCircle, ExternalLink, Copy, Check, AlertCircle, Zap } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface LinkItem {
  id: string
  title: string
  url: string
  description: string
  category: 'navigation' | 'external' | 'documentation' | 'action'
  isVisible?: boolean
}

// Mock data - in a real app, this would come from your routing or API
const commonLinks: LinkItem[] = [
  {
    id: '1',
    title: 'Dashboard',
    url: '/dashboard',
    description: 'Main dashboard with agent overview',
    category: 'navigation'
  },
  {
    id: '2',
    title: 'Review System',
    url: '/review',
    description: 'Review and approve agent work',
    category: 'navigation'
  },
  {
    id: '3',
    title: 'API Documentation',
    url: '/api',
    description: 'API endpoints and documentation',
    category: 'documentation'
  },
  {
    id: '4',
    title: 'GitHub Repository',
    url: 'https://github.com',
    description: 'Source code repository',
    category: 'external'
  },
  {
    id: '5',
    title: 'Agent Chat',
    url: '#chat',
    description: 'Start chatting with your AI team',
    category: 'action'
  }
]

interface WhereIsTheLinkProps {
  className?: string
  onLinkFound?: (link: LinkItem) => void
}

export function WhereIsTheLink({ className, onLinkFound }: WhereIsTheLinkProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [filteredLinks, setFilteredLinks] = useState<LinkItem[]>(commonLinks)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [showAllLinks, setShowAllLinks] = useState(false)

  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredLinks(commonLinks)
      return
    }

    const filtered = commonLinks.filter(link =>
      link.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      link.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      link.url.toLowerCase().includes(searchQuery.toLowerCase())
    )
    
    setFilteredLinks(filtered)
  }, [searchQuery])

  const handleCopyLink = async (link: LinkItem) => {
    try {
      await navigator.clipboard.writeText(link.url)
      setCopiedId(link.id)
      setTimeout(() => setCopiedId(null), 2000)
    } catch (err) {
      console.error('Failed to copy link:', err)
    }
  }

  const handleLinkClick = (link: LinkItem) => {
    onLinkFound?.(link)
    
    if (link.category === 'external') {
      window.open(link.url, '_blank', 'noopener,noreferrer')
    } else if (link.url.startsWith('#')) {
      // Handle anchor links or custom actions
      const element = document.querySelector(link.url)
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' })
      }
    } else {
      // Handle internal navigation
      window.location.href = link.url
    }
  }

  const getCategoryIcon = (category: LinkItem['category']) => {
    switch (category) {
      case 'navigation':
        return <Link className="w-4 h-4" />
      case 'external':
        return <ExternalLink className="w-4 h-4" />
      case 'documentation':
        return <HelpCircle className="w-4 h-4" />
      case 'action':
        return <Zap className="w-4 h-4" />
      default:
        return <Link className="w-4 h-4" />
    }
  }

  const getCategoryColor = (category: LinkItem['category']) => {
    switch (category) {
      case 'navigation':
        return 'text-terminal-blue'
      case 'external':
        return 'text-terminal-amber'
      case 'documentation':
        return 'text-terminal-green'
      case 'action':
        return 'text-terminal-red'
      default:
        return 'text-terminal-green'
    }
  }

  return (
    <Card className={cn('w-full max-w-2xl mx-auto agent-card', className)}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-terminal-green terminal-glow">
          <Search className="w-5 h-5" />
          Where is the link?
        </CardTitle>
        <CardDescription className="text-text-secondary">
          Can't find what you're looking for? Search through available links and navigate easily.
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Search Input */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-text-tertiary" />
          <input
            type="text"
            placeholder="Search for links, pages, or actions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-bg-surface border border-bg-surface-variant rounded-lg 
                     text-text-primary placeholder:text-text-tertiary
                     focus:outline-none focus:border-terminal-green focus:ring-1 focus:ring-terminal-green/20
                     font-mono text-sm"
          />
        </div>

        {/* Search Results */}
        {searchQuery && (
          <div className="mb-4">
            <div className="text-sm text-text-secondary mb-2 font-mono">
              Found {filteredLinks.length} result{filteredLinks.length !== 1 ? 's' : ''}
            </div>
          </div>
        )}

        {/* Links List */}
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {filteredLinks.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <AlertCircle className="w-8 h-8 text-terminal-amber mb-3" />
              <p className="text-text-secondary font-mono">
                No links found matching "{searchQuery}"
              </p>
              <p className="text-text-tertiary text-sm mt-1">
                Try searching for different terms or check the available categories
              </p>
            </div>
          ) : (
            filteredLinks.map((link) => (
              <div
                key={link.id}
                className="group flex items-center justify-between p-3 bg-bg-surface border border-bg-surface-variant 
                         rounded-lg hover:border-terminal-green/50 transition-all duration-200
                         hover:bg-bg-surface-variant/50"
              >
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <div className={cn('mt-1 flex-shrink-0', getCategoryColor(link.category))}>
                    {getCategoryIcon(link.category)}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-text-primary truncate font-mono">
                        {link.title}
                      </h3>
                      <span className={cn(
                        'px-2 py-0.5 text-xs rounded font-mono uppercase tracking-wider',
                        'bg-bg-surface-variant text-text-tertiary'
                      )}>
                        {link.category}
                      </span>
                    </div>
                    
                    <p className="text-sm text-text-secondary mb-2">
                      {link.description}
                    </p>
                    
                    <code className="text-xs text-terminal-blue bg-bg-primary px-2 py-1 rounded font-mono">
                      {link.url}
                    </code>
                  </div>
                </div>

                <div className="flex items-center gap-2 ml-4">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => handleCopyLink(link)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Copy link"
                  >
                    {copiedId === link.id ? (
                      <Check className="w-4 h-4 text-terminal-green" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </Button>
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleLinkClick(link)}
                    className="border-terminal-green/30 text-terminal-green hover:bg-terminal-green/10"
                  >
                    {link.category === 'external' ? 'Open' : 'Go'}
                    {link.category === 'external' && <ExternalLink className="w-3 h-3 ml-1" />}
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Quick Actions */}
        <div className="pt-4 border-t border-bg-surface-variant">
          <div className="text-sm text-text-secondary mb-3 font-mono">Quick Actions:</div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowAllLinks(!showAllLinks)}
              className="text-terminal-blue hover:text-terminal-blue"
            >
              {showAllLinks ? 'Hide' : 'Show'} All Links
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSearchQuery('')}
              className="text-terminal-amber hover:text-terminal-amber"
            >
              Clear Search
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => window.history.back()}
              className="text-text-secondary hover:text-text-primary"
            >
              Go Back
            </Button>
          </div>
        </div>

        {/* Help Text */}
        <div className="mt-4 p-3 bg-bg-primary/50 rounded-lg border border-bg-surface-variant">
          <div className="flex items-start gap-2">
            <HelpCircle className="w-4 h-4 text-terminal-blue mt-0.5 flex-shrink-0" />
            <div className="text-sm text-text-secondary">
              <p className="font-mono mb-1">Still can't find what you need?</p>
              <p>Try checking the main navigation, using browser search (Ctrl+F), or contact support.</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default WhereIsTheLink