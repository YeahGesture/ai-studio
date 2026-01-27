# Where Is The Link? - UI Components

A comprehensive link discovery and navigation system for React applications. Helps users find and navigate to any link in your application with multiple UI variants and smart search capabilities.

## Features

- **Smart Search**: Real-time search across link titles, descriptions, and URLs
- **Auto-Detection**: Automatically discovers links and navigation elements on the page
- **Multiple UI Variants**: Full component, dialog/modal, compact widget, and search bar
- **Keyboard Navigation**: Full keyboard support (↑↓ Enter Esc) and global shortcuts
- **Link Categories**: Organizes links by type (navigation, external, documentation, action)
- **TypeScript Support**: Full type safety and IntelliSense
- **Accessible**: ARIA compliant and keyboard accessible

## Components

### 1. WhereIsTheLink (Main Component)
Full-featured component with search, filtering, and link management.

```tsx
import { WhereIsTheLink } from '@/components/WhereIsTheLink'

<WhereIsTheLink 
  onLinkFound={(link) => console.log('Link selected:', link)}
  className="max-w-4xl"
/>
```

### 2. WhereIsTheLinkDialog (Modal/Dialog)
Perfect for command palette functionality with keyboard shortcuts.

```tsx
import { WhereIsTheLinkDialog } from '@/components/WhereIsTheLinkDialog'

<WhereIsTheLinkDialog />

// Custom trigger
<WhereIsTheLinkDialog 
  trigger={<button>Find Links</button>}
/>
```

### 3. WhereIsTheLinkWidget (Compact Variants)
Space-saving widgets for navigation bars, sidebars, etc.

```tsx
import { WhereIsTheLinkWidget } from '@/components/WhereIsTheLinkWidget'

// Search bar variant
<WhereIsTheLinkWidget 
  variant="search-bar" 
  placeholder="Search links..."
  maxResults={8}
/>

// Compact button variant
<WhereIsTheLinkWidget 
  variant="compact"
  categories={['navigation', 'external']}
/>

// Simple dropdown
<WhereIsTheLinkWidget variant="dropdown" />
```

### 4. GlobalLinkFinder (Global Shortcut)
Add global keyboard shortcuts (like Cmd+K) to any page.

```tsx
import { GlobalLinkFinder } from '@/components/GlobalLinkFinder'

// In your layout or app component
<GlobalLinkFinder shortcut={['cmd', 'k']} />
```

## Hook Usage

For advanced customization, use the hook directly:

```tsx
import { useWhereIsTheLink } from '@/lib/hooks/useWhereIsTheLink'

function CustomLinkFinder() {
  const { 
    discoveredLinks, 
    findLinks, 
    navigateToLink, 
    getLinkStats 
  } = useWhereIsTheLink({
    autoDetectLinks: true,
    includeExternalLinks: true,
    customLinks: [
      {
        id: 'custom-1',
        title: 'Custom Action',
        url: '/custom',
        description: 'My custom link',
        category: 'action'
      }
    ]
  })

  const handleSearch = (query: string) => {
    const results = findLinks(query)
    console.log('Search results:', results)
  }

  return (
    <div>
      <p>Found {discoveredLinks.length} links</p>
      {/* Your custom UI */}
    </div>
  )
}
```

## Integration Examples

### Command Palette (Cmd+K)
```tsx
// In your app layout
import { GlobalLinkFinder } from '@/components/where-is-the-link'

export default function Layout({ children }) {
  return (
    <html>
      <body>
        {children}
        <GlobalLinkFinder shortcut={['cmd', 'k']} />
      </body>
    </html>
  )
}
```

### Navigation Header
```tsx
import { WhereIsTheLinkWidget } from '@/components/where-is-the-link'

function Header() {
  return (
    <header className="flex items-center justify-between p-4">
      <div className="logo">My App</div>
      
      <WhereIsTheLinkWidget 
        variant="search-bar"
        placeholder="Search or navigate..."
        className="max-w-md"
      />
      
      <nav>
        {/* Other nav items */}
      </nav>
    </header>
  )
}
```

### Help/Support Section
```tsx
import { WhereIsTheLink } from '@/components/where-is-the-link'

function SupportPage() {
  return (
    <div className="support-page">
      <h1>How can we help?</h1>
      
      <div className="mb-8">
        <h2>Looking for something?</h2>
        <WhereIsTheLink />
      </div>
      
      {/* Other support content */}
    </div>
  )
}
```

## Link Categories

The system automatically categorizes links:

- **Navigation** 🔗: Internal app pages and routes
- **External** 🌐: Links to external websites  
- **Documentation** 📚: Help pages, API docs, guides
- **Action** ⚡: Buttons, triggers, and interactive elements

## Styling

The components use CSS custom properties that match your app's theme:

```css
:root {
  --terminal-green: #00FF41;
  --terminal-blue: #00D4FF;
  --terminal-amber: #FFB000;
  --terminal-red: #FF0040;
  
  --bg-primary: #0A0A0A;
  --bg-surface: #1A1A1A;
  --bg-surface-variant: #2A2A2A;
  
  --text-primary: #E0E0E0;
  --text-secondary: #B0B0B0;
  --text-tertiary: #808080;
}
```

## Props Reference

### WhereIsTheLink Props
- `className?: string` - Additional CSS classes
- `onLinkFound?: (link: LinkItem) => void` - Callback when link is selected

### WhereIsTheLinkDialog Props
- `trigger?: React.ReactNode` - Custom trigger element
- `open?: boolean` - Controlled open state
- `onOpenChange?: (open: boolean) => void` - Open state change handler
- `className?: string` - Additional CSS classes

### WhereIsTheLinkWidget Props
- `variant?: 'compact' | 'search-bar' | 'dropdown'` - Widget style
- `placeholder?: string` - Input placeholder text
- `maxResults?: number` - Maximum search results to show
- `categories?: Array<'navigation' | 'external' | 'documentation' | 'action'>` - Filter by categories
- `className?: string` - Additional CSS classes

### GlobalLinkFinder Props
- `shortcut?: string[]` - Keyboard shortcut keys (default: ['cmd', 'k'])
- `disabled?: boolean` - Disable the global shortcut

## TypeScript

All components are fully typed with TypeScript:

```tsx
interface LinkItem {
  id: string
  title: string
  url: string
  description: string
  category: 'navigation' | 'external' | 'documentation' | 'action'
  isVisible?: boolean
}
```

This provides excellent IntelliSense and type safety when working with the components and hooks.