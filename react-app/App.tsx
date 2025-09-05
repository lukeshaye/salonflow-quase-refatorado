import { BrowserRouter as Router, Routes, Route } from "react-router";
// REMOVIDO: A linha abaixo será substituída
// import { AuthProvider } from "@getmocha/users-service/react";
import { SupabaseAuthProvider } from "@/react-app/auth/SupabaseAuthProvider"; // NOVO: Importa o nosso provedor
import { Suspense, lazy } from "react";
import HomePage from "@/react-app/pages/Home";
import AuthCallbackPage from "@/react-app/pages/AuthCallback";
import ProtectedRoute from "@/react-app/components/ProtectedRoute";
import LoadingSpinner from "@/react-app/components/LoadingSpinner";

// Lazy load pages for better performance
const DashboardPage = lazy(() => import("@/react-app/pages/Dashboard"));
const AppointmentsPage = lazy(() => import("@/react-app/pages/Appointments"));
const FinancialPage = lazy(() => import("@/react-app/pages/Financial"));
const ProductsPage = lazy(() => import("@/react-app/pages/Products"));
const ClientsPage = lazy(() => import("@/react-app/pages/Clients"));
const SettingsPage = lazy(() => import("@/react-app/pages/Settings"));

export default function App() {
  return (
    // TROCADO: O AuthProvider antigo pelo nosso novo SupabaseAuthProvider
    <SupabaseAuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/auth/callback" element={<AuthCallbackPage />} />
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <Suspense fallback={<LoadingSpinner />}>
                <DashboardPage />
              </Suspense>
            </ProtectedRoute>
          } />
          <Route path="/appointments" element={
            <ProtectedRoute>
              <Suspense fallback={<LoadingSpinner />}>
                <AppointmentsPage />
              </Suspense>
            </ProtectedRoute>
          } />
          <Route path="/financial" element={
            <ProtectedRoute>
              <Suspense fallback={<LoadingSpinner />}>
                <FinancialPage />
              </Suspense>
            </ProtectedRoute>
          } />
          <Route path="/products" element={
            <ProtectedRoute>
              <Suspense fallback={<LoadingSpinner />}>
                <ProductsPage />
              </Suspense>
            </ProtectedRoute>
          } />
          <Route path="/clients" element={
            <ProtectedRoute>
              <Suspense fallback={<LoadingSpinner />}>
                <ClientsPage />
              </Suspense>
            </ProtectedRoute>
          } />
          <Route path="/settings" element={
            <ProtectedRoute>
              <Suspense fallback={<LoadingSpinner />}>
                <SettingsPage />
              </Suspense>
            </ProtectedRoute>
          } />
        </Routes>
      </Router>
    </SupabaseAuthProvider>
  );
}
