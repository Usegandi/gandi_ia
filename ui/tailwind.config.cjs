/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                brand: {
                    dark: '#012a4a',
                    deep: '#013a63',
                    blue: '#003B8E',
                    cyan: '#00BCD4',
                    accent: '#3b82f6',
                    purple: '#a855f7',
                    primary: '#60A5FA',
                    primaryDark: '#2563EB',
                    primaryPastel: '#DBEAFE',
                    input: '#F0FDFB',
                    textPrimary: '#083287',
                    textSecondary: "#00C5D0"
                }
            },
            backgroundImage: {
                'dashboard-gradient':'linear-gradient(106.52deg, #00C5D0 -0.79%, #628EE6 57.54%, #B616C2 115.86%)',
            },
            borderRadius: {
                '4xl': '2rem',
                '5xl': '2.5rem',
            },
            boxShadow: {
                'auth': '0 20px 25px -5px rgba(0, 0, 0, 0.05), 0 10px 10px -5px rgba(0, 0, 0, 0.02)',
                'custom': '0px 4px 10px 0px #00000040',
            },
            animation: {
                'slow-zoom': 'slow-zoom 20s ease-in-out infinite alternate',
                'bounce-subtle': 'bounce-subtle 4s ease-in-out infinite',
            },
            keyframes: {
                'slow-zoom': {
                    'from': { transform: 'scale(1)' },
                    'to': { transform: 'scale(1.1)' },
                },
                'bounce-subtle': {
                    '0%, 100%': { transform: 'translateY(0)' },
                    '50%': { transform: 'translateY(-10px)' },
                }
            }
        },
    },
    plugins: [],
}
