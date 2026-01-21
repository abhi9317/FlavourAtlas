/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        beef: '#8B4513',
        pork: '#FFC0CB',
        chicken: '#FFD700',
        fish: '#4682B4',
        plantBased: '#228B22',
        aldehyde: '#FF6B6B',
        ketone: '#4ECDC4',
        alcohol: '#45B7D1',
        pyrazine: '#FFA07A',
        sulfur: '#FFD93D',
        acid: '#6BCF7F',
        furan: '#A78BFA',
        ester: '#F472B6',
        phenolic: '#FB923C',
      },
    },
  },
  plugins: [],
}
