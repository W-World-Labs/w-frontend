import { createRootRoute, Outlet } from '@tanstack/react-router';
import { SiteHeader } from '../components/SiteHeader';
import { PreferencesProvider } from '../lib/PreferencesContext';

function RootLayout() {
  return (
    <PreferencesProvider>
      <div className="site-shell" id="top">
        <SiteHeader />
        <Outlet />
      </div>
    </PreferencesProvider>
  );
}

export const Route = createRootRoute({ component: RootLayout });
