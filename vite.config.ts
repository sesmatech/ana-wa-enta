import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

// The app was written for the Instinct Files page kit. The repo ships a small
// local stand-in for the four components it uses (FileRouter, FileCard, Group,
// Closing) in src/filekit.tsx, so the source files stay exactly as written.
// The alias below is the only thing that connects the two.
export default defineConfig({
    // Relative asset URLs, so the same build works on a GitHub Pages project
    // page (https://USERNAME.github.io/ana-wa-enta/), on a user page, on a
    // custom domain, and from a local file. If you would rather have absolute
    // URLs, use '/ana-wa-enta/' and keep it in step with the repo name.
    base: './',
    plugins: [react()],
    resolve: {
        alias: {
            '@instinct/files': fileURLToPath(new URL('./src/filekit.tsx', import.meta.url)),
        },
    },
    build: {
        outDir: 'dist',
        assetsDir: 'assets',
    },
});
