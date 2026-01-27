'use client'

import React, { useEffect, useState } from 'react'
import { WhereIsTheLinkDialog } from './WhereIsTheLinkDialog'

interface GlobalLinkFinderProps {
  shortcut?: string[]
  disabled?: boolean
}

export function GlobalLinkFinder({ 
  shortcut = ['cmd', 'k'], 
  disabled = false 
}: GlobalLinkFinderProps) {
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    if (disabled) return

    const handleKeyDown = (event: KeyboardEvent) => {
      // Check if the shortcut matches
      const isShortcutPressed = shortcut.every(key => {
        switch (key.toLowerCase()) {
          case 'cmd':
          case 'meta':
            return event.metaKey
          case 'ctrl':
          case 'control':
            return event.ctrlKey
          case 'alt':
            return event.altKey
          case 'shift':
            return event.shiftKey
          default:
            return event.key.toLowerCase() === key.toLowerCase()
        }
      })

      if (isShortcutPressed) {
        event.preventDefault()
        setIsOpen(true)
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [shortcut, disabled])

  if (disabled) {
    return null
  }

  return (
    <WhereIsTheLinkDialog 
      open={isOpen} 
      onOpenChange={setIsOpen}
      trigger={<div />} // Hidden trigger since we use keyboard shortcut
    />
  )
}

export default GlobalLinkFinder