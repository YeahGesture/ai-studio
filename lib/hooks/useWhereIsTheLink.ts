'use client'

import { useState, useEffect, useCallback } from 'react'

interface LinkItem {
  id: string
  title: string
  url: string
  description: string
  category: 'navigation' | 'external' | 'documentation' | 'action'
  isVisible?: boolean
}

interface UseWhereIsTheLinkOptions {
  autoDetectLinks?: boolean
  includeExternalLinks?: boolean
  customLinks?: LinkItem[]
}

export function useWhereIsTheLink(options: UseWhereIsTheLinkOptions = {}) {
  const {
    autoDetectLinks = true,
    includeExternalLinks = true,
    customLinks = []
  } = options

  const [discoveredLinks, setDiscoveredLinks] = useState<LinkItem[]>([])
  const [isScanning, setIsScanning] = useState(false)

  // Auto-detect links on the current page
  const scanForLinks = useCallback(async () => {
    if (!autoDetectLinks) return

    setIsScanning(true)
    
    try {
      const links: LinkItem[] = []
      
      // Scan for anchor tags
      const anchorElements = document.querySelectorAll('a[href]')
      anchorElements.forEach((element, index) => {
        const anchor = element as HTMLAnchorElement
        const href = anchor.href
        const text = anchor.textContent?.trim() || anchor.getAttribute('aria-label') || href
        
        // Skip if empty or javascript links
        if (!href || href.startsWith('javascript:') || !text) return
        
        // Determine category
        let category: LinkItem['category'] = 'navigation'
        if (href.startsWith('http') && !href.includes(window.location.host)) {
          if (!includeExternalLinks) return
          category = 'external'
        } else if (href.includes('/api') || href.includes('/docs')) {
          category = 'documentation'
        } else if (href.startsWith('#') || anchor.getAttribute('role') === 'button') {
          category = 'action'
        }

        links.push({
          id: `detected-${index}`,
          title: text,
          url: href,
          description: `Found on page: ${text}`,
          category,
          isVisible: isElementVisible(element)
        })
      })

      // Scan for buttons with data-href or onclick navigation
      const buttonElements = document.querySelectorAll('button[data-href], button[onclick*="location"], [role="button"][data-href]')
      buttonElements.forEach((element, index) => {
        const button = element as HTMLElement
        const href = button.getAttribute('data-href') || button.getAttribute('data-url')
        const text = button.textContent?.trim() || button.getAttribute('aria-label')
        
        if (!href || !text) return

        links.push({
          id: `button-${index}`,
          title: text,
          url: href,
          description: `Action button: ${text}`,
          category: 'action',
          isVisible: isElementVisible(element)
        })
      })

      setDiscoveredLinks([...customLinks, ...links])
    } catch (error) {
      console.error('Error scanning for links:', error)
    } finally {
      setIsScanning(false)
    }
  }, [autoDetectLinks, includeExternalLinks, customLinks])

  // Check if element is visible
  const isElementVisible = (element: Element): boolean => {
    const rect = element.getBoundingClientRect()
    const style = window.getComputedStyle(element)
    
    return (
      rect.width > 0 &&
      rect.height > 0 &&
      style.display !== 'none' &&
      style.visibility !== 'hidden' &&
      style.opacity !== '0'
    )
  }

  // Find links by query
  const findLinks = useCallback((query: string): LinkItem[] => {
    if (!query.trim()) return discoveredLinks

    return discoveredLinks.filter(link =>
      link.title.toLowerCase().includes(query.toLowerCase()) ||
      link.description.toLowerCase().includes(query.toLowerCase()) ||
      link.url.toLowerCase().includes(query.toLowerCase())
    )
  }, [discoveredLinks])

  // Navigate to a link
  const navigateToLink = useCallback((link: LinkItem) => {
    if (link.category === 'external') {
      window.open(link.url, '_blank', 'noopener,noreferrer')
    } else if (link.url.startsWith('#')) {
      const element = document.querySelector(link.url)
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' })
      }
    } else if (link.url.startsWith('mailto:') || link.url.startsWith('tel:')) {
      window.location.href = link.url
    } else {
      // For internal navigation, you might want to use Next.js router here
      window.location.href = link.url
    }
  }, [])

  // Get link statistics
  const getLinkStats = useCallback(() => {
    const stats = {
      total: discoveredLinks.length,
      navigation: discoveredLinks.filter(l => l.category === 'navigation').length,
      external: discoveredLinks.filter(l => l.category === 'external').length,
      documentation: discoveredLinks.filter(l => l.category === 'documentation').length,
      action: discoveredLinks.filter(l => l.category === 'action').length,
      visible: discoveredLinks.filter(l => l.isVisible).length,
      hidden: discoveredLinks.filter(l => !l.isVisible).length
    }
    return stats
  }, [discoveredLinks])

  // Effect to scan for links on mount and when options change
  useEffect(() => {
    scanForLinks()
  }, [scanForLinks])

  // Re-scan when DOM changes (debounced)
  useEffect(() => {
    if (!autoDetectLinks) return

    let timeoutId: NodeJS.Timeout
    
    const observer = new MutationObserver(() => {
      clearTimeout(timeoutId)
      timeoutId = setTimeout(scanForLinks, 500)
    })

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['href', 'data-href']
    })

    return () => {
      observer.disconnect()
      clearTimeout(timeoutId)
    }
  }, [autoDetectLinks, scanForLinks])

  return {
    discoveredLinks,
    isScanning,
    findLinks,
    navigateToLink,
    scanForLinks,
    getLinkStats
  }
}

export type { LinkItem }