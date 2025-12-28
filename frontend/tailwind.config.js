import daisyui from "daisyui";

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // Telegram-inspired color palette
        telegram: {
          // Light theme colors
          'bg-primary': '#ffffff',
          'bg-secondary': '#f7f7f7',
          'bg-tertiary': '#e8f4f8',
          'bg-chat': '#ffffff',
          'bg-sent': '#8ed0f9',
          'bg-received': '#ffffff',
          'text-primary': '#000000',
          'text-secondary': '#757575',
          'text-muted': '#9e9e9e',
          'accent': '#2481cc',
          'accent-hover': '#1b6ba8',
          'border': '#e0e0e0',
          'online': '#4caf50',
          'unread': '#2481cc',
          
          // Dark theme colors
          'dark-bg-primary': '#18222d',
          'dark-bg-secondary': '#1c2a3a',
          'dark-bg-tertiary': '#213a4f',
          'dark-bg-chat': '#18222d',
          'dark-bg-sent': '#2b5278',
          'dark-bg-received': '#213a4f',
          'dark-text-primary': '#ffffff',
          'dark-text-secondary': '#a0b3c6',
          'dark-text-muted': '#6b7c8c',
          'dark-accent': '#54a3d8',
          'dark-accent-hover': '#4a90d0',
          'dark-border': '#2f3741',
          'dark-online': '#4caf50',
          'dark-unread': '#54a3d8',
        },
        
        // Custom gradients
        'gradient-primary': 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        'gradient-secondary': 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
        'gradient-accent': 'linear-gradient(135deg, #2481cc 0%, #1b6ba8 100%)',
      },
      
      fontFamily: {
        'telegram': ['Roboto', 'system-ui', 'sans-serif'],
      },
      
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'bounce-subtle': 'bounce 2s infinite',
        'slide-in': 'slideIn 0.3s ease-out',
        'fade-in': 'fadeIn 0.3s ease-out',
        'message-slide': 'messageSlide 0.2s ease-out',
      },
      
      keyframes: {
        slideIn: {
          '0%': { transform: 'translateX(-100%)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        messageSlide: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
      
      boxShadow: {
        'telegram': '0 2px 4px rgba(0, 0, 0, 0.1)',
        'telegram-lg': '0 4px 8px rgba(0, 0, 0, 0.12)',
        'message': '0 1px 2px rgba(0, 0, 0, 0.1)',
      },
      
      backdropBlur: {
        'telegram': '8px',
      },
      
      borderRadius: {
        'message': '18px',
        'button': '8px',
        'card': '12px',
      },
      
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
        '92': '23rem',
        '96': '24rem',
        '100': '25rem',
        '104': '26rem',
        '108': '27rem',
        '112': '28rem',
        '116': '29rem',
        '120': '30rem',
      },
    },
  },
  plugins: [
    daisyui,
    // Custom plugin for Telegram design system
    function({ addUtilities, addComponents, theme }) {
      const newUtilities = {
        '.telegram-transition': {
          transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
        },
        '.telegram-hover': {
          transition: 'background-color 0.2s ease',
        },
        '.message-bubble': {
          borderRadius: theme('borderRadius.message'),
          padding: '8px 12px',
          maxWidth: '70%',
          wordBreak: 'break-word',
        },
        '.chat-item': {
          padding: '12px 16px',
          borderRadius: theme('borderRadius.card'),
          transition: 'background-color 0.2s ease',
        },
        '.sidebar-item': {
          padding: '10px 14px',
          borderRadius: theme('borderRadius.button'),
          transition: 'all 0.2s ease',
        },
      };

      const newComponents = {
        '.telegram-button': {
          borderRadius: theme('borderRadius.button'),
          fontWeight: '500',
          padding: '8px 16px',
          transition: 'all 0.2s ease',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px',
        },
        '.telegram-input': {
          borderRadius: theme('borderRadius.message'),
          padding: '10px 14px',
          border: '1px solid',
          borderColor: theme('colors.telegram.border'),
          transition: 'all 0.2s ease',
          outline: 'none',
        },
        '.telegram-input:focus': {
          borderColor: theme('colors.telegram.accent'),
          boxShadow: '0 0 0 2px rgba(36, 129, 204, 0.1)',
        },
      };

      addUtilities(newUtilities);
      addComponents(newComponents);
    },
  ],
  daisyui: {
    themes: [
      // Custom Telegram Light theme
      {
        telegram: {
          "primary": "#2481cc",
          "primary-focus": "#1b6ba8",
          "primary-content": "#ffffff",
          "secondary": "#f7f7f7",
          "secondary-focus": "#e8e8e8",
          "secondary-content": "#000000",
          "accent": "#4caf50",
          "accent-focus": "#45a049",
          "accent-content": "#ffffff",
          "neutral": "#757575",
          "neutral-focus": "#616161",
          "neutral-content": "#ffffff",
          "base-100": "#ffffff",
          "base-200": "#f7f7f7",
          "base-300": "#e0e0e0",
          "base-content": "#000000",
          "info": "#2196f3",
          "success": "#4caf50",
          "warning": "#ff9800",
          "error": "#f44336",
        },
      },
      // Custom Telegram Dark theme
      {
        "telegram-dark": {
          "primary": "#54a3d8",
          "primary-focus": "#4a90d0",
          "primary-content": "#ffffff",
          "secondary": "#1c2a3a",
          "secondary-focus": "#213a4f",
          "secondary-content": "#ffffff",
          "accent": "#4caf50",
          "accent-focus": "#45a049",
          "accent-content": "#ffffff",
          "neutral": "#6b7c8c",
          "neutral-focus": "#5a6977",
          "neutral-content": "#ffffff",
          "base-100": "#18222d",
          "base-200": "#1c2a3a",
          "base-300": "#2f3741",
          "base-content": "#ffffff",
          "info": "#2196f3",
          "success": "#4caf50",
          "warning": "#ff9800",
          "error": "#f44336",
        },
      },
      // Keep existing themes as fallback
      "light",
      "dark",
      "cupcake",
      "bumblebee",
      "emerald",
      "corporate",
      "synthwave",
      "retro",
      "cyberpunk",
      "valentine",
      "halloween",
      "garden",
      "forest",
      "aqua",
      "lofi",
      "pastel",
      "fantasy",
      "wireframe",
      "black",
      "luxury",
      "dracula",
      "cmyk",
      "autumn",
      "business",
      "acid",
      "lemonade",
      "night",
      "coffee",
      "winter",
      "dim",
      "nord",
      "sunset",
    ],
  },
};