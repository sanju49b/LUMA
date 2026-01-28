import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        orange: {
          primary: '#FF6B35',
          bright: '#FF8C42',
          dark: '#D84315',
        },
        beige: {
          light: '#F5E6D3',
          warm: '#E8D5B7',
          dark: '#D4C4A0',
        },
        bg: {
          dark: '#1A1612',
          darker: '#0F0D0A',
        },
        // LUMA marketing / AI-native palette
        luma: {
          bg: '#0a0a0f',
          'bg-elevated': '#12121a',
          'bg-card': '#16161f',
          border: 'rgba(139, 92, 246, 0.2)',
          primary: '#8b5cf6',
          'primary-light': '#a78bfa',
          'primary-dark': '#7c3aed',
          accent: '#06b6d4',
          'accent-light': '#22d3ee',
          muted: '#71717a',
          'muted-light': '#a1a1aa',
          foreground: '#fafafa',
          'foreground-muted': '#d4d4d8',
        },
        risk: {
          low: '#10b981',
          medium: '#f59e0b',
          high: '#ef4444',
          critical: '#dc2626',
        },
        // Demo/playground palette (no gradients)
        demo: {
          bg: '#0a0a0a',
          'bg-panel': '#141414',
          border: '#262626',
          grid: '#1a1a1a',
          info: '#3b82f6',
        },
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'Plus Jakarta Sans', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'JetBrains Mono', 'ui-monospace', 'monospace'],
        serif: ['Georgia', 'serif'],
        heading: ['var(--font-sans)', 'Plus Jakarta Sans', 'system-ui', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-up': 'slideUp 0.5s ease-out',
        'glow-pulse': 'glowPulse 2s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        slideUp: { '0%': { opacity: '0', transform: 'translateY(16px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        glowPulse: { '0%, 100%': { opacity: '0.5' }, '50%': { opacity: '1' } },
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'luma-gradient': 'linear-gradient(135deg, #8b5cf6 0%, #06b6d4 50%, #8b5cf6 100%)',
        'luma-hero': 'linear-gradient(180deg, rgba(10,10,15,0) 0%, rgba(10,10,15,0.8) 50%, #0a0a0f 100%)',
        'demo-grid': 'radial-gradient(circle at 1px 1px, #1a1a1a 1px, transparent 0)',
        'demo-vignette': 'radial-gradient(ellipse 80% 60% at 50% 40%, transparent 0%, rgba(10,10,10,0.4) 100%)',
      },
      backgroundSize: {
        'demo-grid': '32px 32px',
      },
      boxShadow: {
        'glass': '0 8px 32px rgba(0,0,0,0.3)',
        'glow': '0 0 40px rgba(139, 92, 246, 0.15)',
        'glow-accent': '0 0 24px rgba(6, 182, 212, 0.2)',
      },
      accentColor: {
        'luma-primary': '#8b5cf6',
      },
    },
  },
  plugins: [],
}

export default config
