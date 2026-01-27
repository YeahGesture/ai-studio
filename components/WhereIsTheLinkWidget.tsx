'use client'

import React, { useState, useRef, useEffect } from 'react'
import { Search, Link, ChevronDown, ExternalLink, Navigation } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useWhereIsTheLink, type LinkItem } from '@/lib/hooks/useWhereIsTheLink'
import { cn } from '@/lib/utils'

interface WhereIsTheLinkWidgetProps {
  className?: string
  variant?: 'compact' | 'search-bar' | 'dropdown'
  placeholder?: string
  maxResults?: number
  categories?: Array<'navigation' | 'external' | 'documentation' | 'action'>
}

export function WhereIsTheLinkWidget({ 
  className,
  variant = 'search-bar',
  placeholder = "Where is the link?",
  maxResults = 5,
  categories = ['navigation', 'external', 'documentation', 'action']
}: WhereIsTheLinkWidgetProps) {
  const [query, setQuery] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const [focusedIndex, setFocusedIndex] = useState(-1)
  const inputRef = useRef<HTMLInputElement>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const { findLinks, navigateToLink, getLinkStats } = useWhereIsTheLink({
    autoDetectLinks: true,
    includeExternalLinks: categories.includes('external')
  })

  const filteredLinks = findLinks(query)
    .filter(link => categories.includes(link.category))
    .slice(0, maxResults)

  const stats = getLinkStats()

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return

      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault()
          setFocusedIndex(prev => 
            prev < filteredLinks.length - 1 ? prev + 1 : 0
          )
          break
        case 'ArrowUp':
          e.preventDefault()
          setFocusedIndex(prev => 
            prev > 0 ? prev - 1 : filteredLinks.length - 1
          )
          break
        case 'Enter':
          e.preventDefault()
          if (focusedIndex >= 0 && filteredLinks[focusedIndex]) {
            handleLinkSelect(filteredLinks[focusedIndex])
          }
          break
        case 'Escape':
          e.preventDefault()
          setIsOpen(false)
          inputRef.current?.blur()
          break
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, focusedIndex, filteredLinks])

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleLinkSelect = (link: LinkItem) => {
    navigateToLink(link)
    setQuery('')
    setIsOpen(false)
    setFocusedIndex(-1)
  }

  const getCategoryIcon = (category: LinkItem['category']) => {
    switch (category) {
      case 'navigation':
        return <Navigation className="w-3 h-3" />
      case 'external':
        return <ExternalLink className="w-3 h-3" />
      case 'documentation':
        return <Link className="w-3 h-3" />
      case 'action':
        return <Search className="w-3 h-3" />
      default:
        return <Link className="w-3 h-3" />
    }
  }

  if (variant === 'compact') {
    return (
      <div className={cn('relative', className)} ref={dropdownRef}>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsOpen(!isOpen)}
          className="gap-2 text-terminal-blue hover:text-terminal-blue"
        >
          <Search className="w-4 h-4" />
          Find Link
          <ChevronDown className={cn(
            "w-3 h-3 transition-transform",
            isOpen && "rotate-180"
          )} />
        </Button>

        {isOpen && (
          <div className="absolute top-full left-0 mt-2 w-80 bg-bg-surface border border-bg-surface-variant rounded-lg shadow-lg z-50">
            <div className="p-3 border-b border-bg-surface-variant">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-text-tertiary" />
                <input
                  ref={inputRef}
                  type="text"
                  placeholder={placeholder}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-bg-primary border border-bg-surface-variant rounded 
                           text-text-primary placeholder:text-text-tertiary text-sm font-mono
                           focus:outline-none focus:border-terminal-green"
                  autoFocus
                />
              </div>
            </div>

            <div className="max-h-64 overflow-y-auto">
              {filteredLinks.length === 0 ? (
                <div className="p-4 text-center text-text-secondary">
                  {query ? 'No links found' : `${stats.total} links available`}
                </div>
              ) : (
                filteredLinks.map((link, index) => (
                  <button
                    key={link.id}
                    onClick={() => handleLinkSelect(link)}
                    className={cn(
                      'w-full flex items-center gap-3 p-3 text-left hover:bg-bg-surface-variant transition-colors',
                      focusedIndex === index && 'bg-bg-surface-variant'
                    )}
                  >
                    <div className="text-terminal-green">
                      {getCategoryIcon(link.category)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-text-primary text-sm truncate font-mono">
                        {link.title}
                      </div>
                      <div className="text-xs text-text-secondary truncate">
                        {link.url}
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    )
  }

  if (variant === 'dropdown') {
    return (
      <div className={cn('relative w-full max-w-md', className)} ref={dropdownRef}>
        <select
          className="w-full px-4 py-2 bg-bg-surface border border-bg-surface-variant rounded-lg 
                   text-text-primary font-mono text-sm
                   focus:outline-none focus:border-terminal-green"
          onChange={(e) => {
            const link = filteredLinks.find(l => l.id === e.target.value)
            if (link) handleLinkSelect(link)
          }}
          value=""
        >
          <option value="" disabled>
            {placeholder}
          </option>
          {filteredLinks.map((link) => (
            <option key={link.id} value={link.id}>
              {link.title} - {link.url}
            </option>
          ))}
        </select>
      </div>
    )
  }

  // Default: search-bar variant
  return (
    <div className={cn('relative w-full max-w-md', className)} ref={dropdownRef}>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-text-tertiary" />
        <input
          ref={inputRef}
          type="text"
          placeholder={placeholder}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setIsOpen(true)}
          className="w-full pl-10 pr-4 py-3 bg-bg-surface border border-bg-surface-variant rounded-lg 
                   text-text-primary placeholder:text-text-tertiary font-mono text-sm
                   focus:outline-none focus:border-terminal-green focus:ring-1 focus:ring-terminal-green/20"
        />
      </div>

      {isOpen && (query.length > 0 || filteredLinks.length > 0) && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-bg-surface border border-bg-surface-variant rounded-lg shadow-lg z-50">
          <div className="max-h-64 overflow-y-auto">
            {filteredLinks.length === 0 ? (
              <div className="p-4 text-center text-text-secondary font-mono text-sm">
                No links found matching "{query}"
              </div>
            ) : (
              <>
                {query && (
                  <div className="p-2 border-b border-bg-surface-variant">
                    <div className="text-xs text-text-secondary font-mono">
                      {filteredLinks.length} result{filteredLinks.length !== 1 ? 's' : ''}
                    </div>
                  </div>
                )}
                {filteredLinks.map((link, index) => (
                  <button
                    key={link.id}
                    onClick={() => handleLinkSelect(link)}
                    className={cn(
                      'w-full flex items-center gap-3 p-3 text-left hover:bg-bg-surface-variant transition-colors',
                      focusedIndex === index && 'bg-bg-surface-variant'
                    )}
                  >
                    <div className="text-terminal-green">
                      {getCategoryIcon(link.category)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-text-primary text-sm truncate font-mono">
                        {link.title}
                      </div>
                      <div className="text-xs text-text-secondary truncate">
                        {link.description}
                      </div>
                    </div>
                    <div className="text-xs text-text-tertiary font-mono">
                      {link.category}
                    </div>
                  </button>
                ))}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default WhereIsTheLinkWidget