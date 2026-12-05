import { type ReactNode } from 'react';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Route, Switch, useLocation, Router as WouterRouter } from 'wouter';
import { Shell } from '@/components/layout';
import { StoreProvider } from '@/lib/store';
import { installNavHistory } from '@/lib/nav-history';
import Home from '@/pages/home';
import CollectionPage from '@/pages/collection';
import ProductPage from '@/pages/product';
import SearchPage from '@/pages/search';
import WishlistPage from '@/pages/wishlist';
import BagPage from '@/pages/bag';
import CheckoutPage from '@/pages/checkout';
import { AboutPage, ShippingPage, SizeGuidePage, PrivacyPage } from '@/pages/info';
import NotFound from '@/pages/not-found';

installNavHistory();

function Router() {
  return (
    <RoutedErrorBoundary>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/collection/:collection" component={CollectionPage} />
        <Route path="/product/:slug" component={ProductPage} />
        <Route path="/search" component={SearchPage} />
        <Route path="/wishlist" component={WishlistPage} />
        <Route path="/bag" component={BagPage} />
        <Route path="/checkout" component={CheckoutPage} />
        <Route path="/about" component={AboutPage} />
        <Route path="/shipping" component={ShippingPage} />
        <Route path="/size-guide" component={SizeGuidePage} />
        <Route path="/privacy" component={PrivacyPage} />
        <Route component={NotFound} />
      </Switch>
    </RoutedErrorBoundary>
  );
}

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function App() {
  return (
    <TooltipProvider>
      <StoreProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
          <Shell>
            <Router />
          </Shell>
        </WouterRouter>
        <Toaster />
      </StoreProvider>
    </TooltipProvider>
  );
}

export default App;
