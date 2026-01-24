const revenueTheme = {
  extend: {
    colors: {
      revenue: {
        primary: '#10B981',
        secondary: '#059669',
        accent: '#34D399',
        light: '#D1FAE5',
        dark: '#064E3B',
        50: '#ECFDF5',
        100: '#D1FAE5',
        200: '#A7F3D0',
        300: '#6EE7B7',
        400: '#34D399',
        500: '#10B981',
        600: '#059669',
        700: '#047857',
        800: '#065F46',
        900: '#064E3B',
        950: '#022C22',
      },
      growth: {
        positive: '#10B981',
        negative: '#EF4444',
        neutral: '#6B7280',
        bg: {
          positive: '#ECFDF5',
          negative: '#FEF2F2',
          neutral: '#F9FAFB',
        }
      },
      dashboard: {
        bg: '#FAFAFA',
        card: '#FFFFFF',
        border: '#E5E7EB',
        text: {
          primary: '#111827',
          secondary: '#6B7280',
          muted: '#9CA3AF',
        }
      },
      chart: {
        line1: '#10B981',
        line2: '#3B82F6',
        line3: '#F59E0B',
        line4: '#EF4444',
        area1: 'rgba(16, 185, 129, 0.1)',
        area2: 'rgba(59, 130, 246, 0.1)',
        grid: '#F3F4F6',
        axis: '#D1D5DB',
      }
    },
    spacing: {
      '18': '4.5rem',
      '88': '22rem',
      '128': '32rem',
      'dashboard-gutter': '1.5rem',
      'card-padding': '1.5rem',
      'section-gap': '2rem',
    },
    fontSize: {
      'metric': ['2.5rem', { lineHeight: '1.2', fontWeight: '700' }],
      'metric-sm': ['1.875rem', { lineHeight: '1.2', fontWeight: '600' }],
      'label': ['0.75rem', { lineHeight: '1.4', fontWeight: '500' }],
    },
    borderRadius: {
      'card': '0.75rem',
      'metric': '0.5rem',
    },
    boxShadow: {
      'card': '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
      'card-hover': '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
      'metric': '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
    },
    animation: {
      'fade-in': 'fadeIn 0.5s ease-in-out',
      'slide-up': 'slideUp 0.3s ease-out',
      'pulse-revenue': 'pulseRevenue 2s infinite',
      'counter': 'counter 1s ease-out',
    },
    keyframes: {
      fadeIn: {
        '0%': { opacity: '0' },
        '100%': { opacity: '1' },
      },
      slideUp: {
        '0%': { transform: 'translateY(10px)', opacity: '0' },
        '100%': { transform: 'translateY(0)', opacity: '1' },
      },
      pulseRevenue: {
        '0%, 100%': { backgroundColor: 'rgb(16 185 129 / 0.1)' },
        '50%': { backgroundColor: 'rgb(16 185 129 / 0.2)' },
      },
      counter: {
        '0%': { transform: 'scale(0.8)', opacity: '0' },
        '100%': { transform: 'scale(1)', opacity: '1' },
      },
    },
    gridTemplateColumns: {
      'dashboard': 'repeat(auto-fit, minmax(300px, 1fr))',
      'metrics': 'repeat(auto-fit, minmax(250px, 1fr))',
      'revenue-breakdown': '1fr 200px',
    },
    backgroundImage: {
      'revenue-gradient': 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
      'growth-gradient': 'linear-gradient(135deg, #ECFDF5 0%, #D1FAE5 100%)',
      'chart-gradient': 'linear-gradient(180deg, rgba(16, 185, 129, 0.2) 0%, rgba(16, 185, 129, 0.05) 100%)',
    },
  },
}

export default revenueTheme