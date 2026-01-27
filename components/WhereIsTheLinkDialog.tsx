'use client'

import React, { useState } from 'react'
import { Search, Link, Keyboard, Command } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { WhereIsTheLink } from './WhereIsTheLink'
import { useWhereIsTheLink, type LinkItem } from '@/lib/hooks/useWhereIsTheLink'
import { cn } from '@/lib/utils'

interface WhereIsTheLinkDialogProps {
  trigger?: React.ReactNode
  open?: boolean
  onOpenChange?: (open: boolean) => void
  className?: string
}

export function WhereIsTheLinkDialog({ 
  trigger, 
  open, 
  onOpenChange,
  className 
}: WhereIsTheLinkDialogProps) {
  const [internalOpen, setInternalOpen] = useState(false)
  const isControlled = open !== undefined
  const isOpen = isControlled ? open : internalOpen
  const setOpen = isControlled ? (onOpenChange || (() => {})) : setInternalOpen

  const { navigateToLink } = useWhereIsTheLink()

  const handleLinkFound = (link: LinkItem) => {
    navigateToLink(link)
    setOpen(false)
  }

  const defaultTrigger = (
    <Button 
      variant="outline" 
      size="sm"
      className="gap-2 text-terminal-blue border-terminal-blue/30 hover:bg-terminal-blue/10"
    >
      <Search className="w-4 h-4" />
      Find Link
      <kbd className="pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground opacity-100">
        <Command className="w-3 h-3" />K
      </kbd>
    </Button>
  )

  return (
    <Dialog open={isOpen} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || defaultTrigger}
      </DialogTrigger>
      
      <DialogContent className={cn(
        'max-w-3xl max-h-[85vh] overflow-hidden bg-bg-surface border-bg-surface-variant',
        className
      )}>
        <DialogHeader className="border-b border-bg-surface-variant pb-4">
          <DialogTitle className="flex items-center gap-2 text-terminal-green terminal-glow">
            <Link className="w-5 h-5" />
            Where is the link?
          </DialogTitle>
          <DialogDescription className="text-text-secondary">
            Search and navigate to any link on this application. Use the search below or browse by category.
          </DialogDescription>
        </DialogHeader>

        <div className="overflow-y-auto flex-1 -mx-6">
          <div className="px-6">
            <WhereIsTheLink 
              onLinkFound={handleLinkFound}
              className="border-0 shadow-none bg-transparent"
            />
          </div>
        </div>

        {/* Keyboard shortcuts hint */}
        <div className="border-t border-bg-surface-variant pt-4">
          <div className="flex items-center justify-between text-xs text-text-tertiary">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1">
                <kbd className="px-2 py-1 bg-bg-surface border border-bg-surface-variant rounded font-mono">
                  ↑↓
                </kbd>
                <span>Navigate</span>
              </div>
              <div className="flex items-center gap-1">
                <kbd className="px-2 py-1 bg-bg-surface border border-bg-surface-variant rounded font-mono">
                  Enter
                </kbd>
                <span>Open link</span>
              </div>
              <div className="flex items-center gap-1">
                <kbd className="px-2 py-1 bg-bg-surface border border-bg-surface-variant rounded font-mono">
                  Esc
                </kbd>
                <span>Close</span>
              </div>
            </div>
            <div className="flex items-center gap-1 text-terminal-green">
              <Keyboard className="w-3 h-3" />
              <span>Keyboard navigation enabled</span>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default WhereIsTheLinkDialog