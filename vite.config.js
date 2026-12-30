import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite is the development server and build tool. This plugin teaches it to understand JSX.
export default defineConfig({
  plugins: [react()],
});
