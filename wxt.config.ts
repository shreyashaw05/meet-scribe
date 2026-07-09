import { defineConfig } from 'wxt';
import tailwindcss from '@tailwindcss/vite';

// See https://wxt.dev/api/config.html
export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  vite: () => ({
    plugins: [tailwindcss()],
  }),
  manifest: {
    name: 'MeetScribe',
    description: 'AI Meeting Notes Generator for Google Meet, Microsoft Teams, and Zoom Web',
    permissions: ['storage', 'activeTab', 'sidePanel'],
    host_permissions: [
      '<all_urls>',
      '*://api.deepgram.com/*',
      '*://generativelanguage.googleapis.com/*',
      '*://api.openai.com/*',
      '*://meet.google.com/*',
      '*://*.zoom.us/*',
      '*://*.zoom.com/*',
      '*://teams.microsoft.com/*',
      '*://teams.live.com/*'
    ],
    action: {},
    side_panel: {
      default_path: 'sidepanel.html'
    }
  }
});

