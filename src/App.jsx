import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppStoreProvider } from './store/AppStoreContext.jsx';
import { DemoPanel } from './components/DemoPanel.jsx';
import { LoginPage } from './auth/LoginPage.jsx';
import { LandingPage } from './features/landing/LandingPage.jsx';
import { SavedPage } from './features/customer/SavedPage.jsx';
import { RouteGuard } from './auth/RouteGuard.jsx';
import { CustomerLayout } from './features/customer/CustomerLayout.jsx';
import { HomePage } from './features/customer/HomePage.jsx';
import { BrowsePage } from './features/customer/BrowsePage.jsx';
import { DetailPage } from './features/customer/DetailPage.jsx';
import { CartPage } from './features/customer/CartPage.jsx';
import { CheckoutPage } from './features/customer/CheckoutPage.jsx';
import { TrackingPage } from './features/customer/TrackingPage.jsx';
import { HistoryPage } from './features/customer/HistoryPage.jsx';
import { AccountPage } from './features/customer/AccountPage.jsx';
import { PartnerLayout } from './features/partner/PartnerLayout.jsx';
import { OverviewPage } from './features/partner/OverviewPage.jsx';
import { InventoryPage } from './features/partner/InventoryPage.jsx';
import { CreateNightBoxPage } from './features/partner/CreateNightBoxPage.jsx';
import { ListingsPage } from './features/partner/ListingsPage.jsx';
import { OrdersPage } from './features/partner/OrdersPage.jsx';
import { PerformancePage } from './features/partner/PerformancePage.jsx';
import { OpsLayout } from './features/ops/OpsLayout.jsx';
import { CommandPage } from './features/ops/CommandPage.jsx';
import { OpsListingsPage } from './features/ops/OpsListingsPage.jsx';
import { EconomicsPage } from './features/ops/EconomicsPage.jsx';
import { ReliabilityPage } from './features/ops/ReliabilityPage.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <AppStoreProvider>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />

          <Route
            path="/app"
            element={
              <RouteGuard allowedRoles={['customer']}>
                <CustomerLayout />
              </RouteGuard>
            }
          >
            <Route index element={<HomePage />} />
            <Route path="search" element={<BrowsePage />} />
            <Route path="listing/:id" element={<DetailPage />} />
            <Route path="cart" element={<CartPage />} />
            <Route path="checkout" element={<CheckoutPage />} />
            <Route path="orders" element={<HistoryPage />} />
            <Route path="orders/:id" element={<TrackingPage />} />
            <Route path="saved" element={<SavedPage />} />
            <Route path="account" element={<AccountPage />} />
          </Route>

          <Route
            path="/partner"
            element={
              <RouteGuard allowedRoles={['partner']}>
                <PartnerLayout />
              </RouteGuard>
            }
          >
            <Route index element={<OverviewPage />} />
            <Route path="inventory" element={<InventoryPage />} />
            <Route path="create" element={<CreateNightBoxPage />} />
            <Route path="listings" element={<ListingsPage />} />
            <Route path="orders" element={<OrdersPage />} />
            <Route path="performance" element={<PerformancePage />} />
          </Route>

          <Route
            path="/ops"
            element={
              <RouteGuard allowedRoles={['ops']}>
                <OpsLayout />
              </RouteGuard>
            }
          >
            <Route index element={<CommandPage />} />
            <Route path="listings" element={<OpsListingsPage />} />
            <Route path="economics" element={<EconomicsPage />} />
            <Route path="reliability" element={<ReliabilityPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
        <DemoPanel />
      </AppStoreProvider>
    </BrowserRouter>
  );
}
