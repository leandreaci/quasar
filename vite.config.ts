import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import {resolve} from "path";
import { reactRouter } from "@react-router/dev/vite";

// https://vite.dev/config/
export default defineConfig({
    plugins: [react(), reactRouter()],
    resolve: {
        tsconfigPaths: true,
        alias: {
            '@': resolve(__dirname, './src'),
            '&': resolve(__dirname, './tests'),
        },
    },
})
