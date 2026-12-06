import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider, createRouter } from '@tanstack/react-router';
import { getRouterBasepath } from './lib/router-basepath';
import { routeTree } from './routeTree.gen';
import './styles/tokens.css';
import './styles/global.css';
import './styles/components.css';
import './styles/styles-gallery.css';
import './styles/product-modules.css';
import './styles/style-presets.css';

const queryClient = new QueryClient();
const router = createRouter({
  routeTree,
  basepath: getRouterBasepath(import.meta.env.BASE_URL),
});

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
);
