/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                // You can extend the theme here if needed, 
                // but we are using default slate/blue/etc from App.jsx
            }
        },
    },
    plugins: [],
}
