/**
 * Design System Constants
 * Centralized design tokens for consistent theming
 */

// Color palette - Terminal inspired with better accessibility
export const colors = {
  // Backgrounds
  primary: '#0A0A0A',     // Main background
  surface: '#1A1A1A',     // Cards, panels
  elevated: '#2A2A2A',    // Hover states, borders
  overlay: '#1A1A1A',     // Modals, sheets
  
  // Terminal colors
  terminal: {
    green: '#00FF41',     // Primary accent
    blue: '#00D4FF',      // Secondary accent
    amber: '#FFB000',     // Warning/thinking
    red: '#FF0040',       // Error/destructive
    purple: '#A855F7',    // Special states
  },
  
  // Text hierarchy
  text: {
    primary: '#E0E0E0',   // Main text
    secondary: '#B0B0B0', // Secondary text
    tertiary: '#808080',  // Muted text
    quaternary: '#606060', // Very muted
    inverse: '#0A0A0A',   // Text on colored backgrounds
  },
  
  // Borders and dividers
  border: {
    primary: '#2A2A2A',
    secondary: '#1A1A1A',
    hover: '#3A3A3A',
    focus: '#00FF41',
    muted: '#404040',
  },
  
  // Status colors
  status: {
    success: '#00FF41',
    warning: '#FFB000', 
    error: '#FF0040',
    info: '#00D4FF',
    neutral: '#808080',
  },
} as const;

// Typography scale
export const typography = {
  // Font families
  sans: ['Inter', 'system-ui', 'sans-serif'],
  mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
  
  // Font sizes (using rem for accessibility)
  sizes: {
    xs: '0.75rem',    // 12px
    sm: '0.875rem',   // 14px
    base: '1rem',     // 16px
    lg: '1.125rem',   // 18px
    xl: '1.25rem',    // 20px
    '2xl': '1.5rem',  // 24px
    '3xl': '1.875rem', // 30px
    '4xl': '2.25rem', // 36px
  },
  
  // Line heights
  leading: {
    tight: '1.25',
    normal: '1.5',
    relaxed: '1.625',
  },
  
  // Font weights
  weight: {
    normal: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  },
} as const;

// Spacing system (8px base grid)
export const spacing = {
  0: '0',
  1: '0.25rem',   // 4px
  2: '0.5rem',    // 8px
  3: '0.75rem',   // 12px
  4: '1rem',      // 16px
  5: '1.25rem',   // 20px
  6: '1.5rem',    // 24px
  8: '2rem',      // 32px
  10: '2.5rem',   // 40px
  12: '3rem',     // 48px
  16: '4rem',     // 64px
  20: '5rem',     // 80px
  24: '6rem',     // 96px
} as const;

// Border radius system
export const radius = {
  none: '0',
  sm: '0.125rem',   // 2px
  base: '0.25rem',  // 4px
  md: '0.375rem',   // 6px
  lg: '0.5rem',     // 8px
  xl: '0.75rem',    // 12px
  '2xl': '1rem',    // 16px
  '3xl': '1.5rem',  // 24px
  full: '9999px',
} as const;

// Shadow system
export const shadows = {
  sm: '0 1px 2px 0 rgb(0 0 0 / 0.3)',
  base: '0 1px 3px 0 rgb(0 0 0 / 0.4), 0 1px 2px -1px rgb(0 0 0 / 0.4)',
  md: '0 4px 6px -1px rgb(0 0 0 / 0.4), 0 2px 4px -2px rgb(0 0 0 / 0.4)',
  lg: '0 10px 15px -3px rgb(0 0 0 / 0.4), 0 4px 6px -4px rgb(0 0 0 / 0.4)',
  xl: '0 20px 25px -5px rgb(0 0 0 / 0.4), 0 8px 10px -6px rgb(0 0 0 / 0.4)',
  inner: 'inset 0 2px 4px 0 rgb(0 0 0 / 0.3)',
  glow: '0 0 20px rgb(0 255 65 / 0.3)',
} as const;

// Animation easing curves
export const easing = {
  linear: 'linear',
  easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
  easeOut: 'cubic-bezier(0, 0, 0.2, 1)',
  easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
  
  // Custom terminal-style easing
  terminal: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
  bounce: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
} as const;

// Breakpoints for responsive design
export const breakpoints = {
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1536px',
} as const;

// Z-index scale
export const zIndex = {
  base: 0,
  raised: 10,
  dropdown: 1000,
  modal: 1500,
  popover: 1600,
  tooltip: 1700,
  toast: 1800,
  overlay: 1900,
} as const;

// Component-specific constants
export const components = {
  // Button heights
  button: {
    sm: '2rem',     // 32px
    base: '2.5rem', // 40px
    lg: '3rem',     // 48px
    xl: '3.5rem',   // 56px
  },
  
  // Input heights
  input: {
    sm: '2rem',     // 32px
    base: '2.5rem', // 40px
    lg: '3rem',     // 48px
  },
  
  // Avatar sizes
  avatar: {
    xs: '1.5rem',   // 24px
    sm: '2rem',     // 32px
    base: '2.5rem', // 40px
    lg: '3rem',     // 48px
    xl: '4rem',     // 64px
  },
} as const;

// Agent-specific styling
export const agents = {
  ceo: {
    color: colors.terminal.blue,
    icon: '🎯',
    gradient: 'linear-gradient(135deg, #00D4FF 0%, #0066FF 100%)',
  },
  designer: {
    color: colors.terminal.amber,
    icon: '🎨',
    gradient: 'linear-gradient(135deg, #FFB000 0%, #FF6B00 100%)',
  },
  engineer: {
    color: colors.terminal.green,
    icon: '💻',
    gradient: 'linear-gradient(135deg, #00FF41 0%, #00CC66 100%)',
  },
  team: {
    color: colors.terminal.green,
    icon: '👥',
    gradient: 'linear-gradient(135deg, #00FF41 0%, #00D4FF 100%)',
  },
} as const;

// Motion constants for animations
export const motion = {
  // Duration
  duration: {
    fast: 150,
    normal: 250,
    slow: 350,
    slower: 500,
  },
  
  // Common spring configs
  spring: {
    bouncy: {
      type: "spring" as const,
      damping: 10,
      stiffness: 80,
    },
    smooth: {
      type: "spring" as const,
      damping: 20,
      stiffness: 100,
    },
    snappy: {
      type: "spring" as const,
      damping: 25,
      stiffness: 200,
    },
  },
  
  // Common variants
  variants: {
    fadeIn: {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
    },
    slideUp: {
      initial: { opacity: 0, y: 20 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -20 },
    },
    slideDown: {
      initial: { opacity: 0, y: -20 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: 20 },
    },
    scaleIn: {
      initial: { opacity: 0, scale: 0.95 },
      animate: { opacity: 1, scale: 1 },
      exit: { opacity: 0, scale: 0.95 },
    },
  },
} as const;