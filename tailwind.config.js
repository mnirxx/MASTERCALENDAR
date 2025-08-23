/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f8f6f2',   // Light beige
          100: '#f0ebe0',  // Beige
          900: '#1a4d3a',  // Dark green
        },
        status: {
          done: '#16a34a',      // Green
          assigned: '#3b82f6',  // Blue  
          incomplete: '#f97316', // Orange
          scheduled: '#6b7280',  // Gray
        },
        priority: {
          red: '#dc2626',
          orange: '#ea580c', 
          yellow: '#ca8a04',
          blue: '#2563eb',
        }
      },
    },
  },
  plugins: [],
}