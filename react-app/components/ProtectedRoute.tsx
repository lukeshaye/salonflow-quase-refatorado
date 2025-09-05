import { useSupabaseAuth } from "@/react-app/auth/SupabaseAuthProvider"; // NOVO: Usa o nosso hook
import { Navigate } from "react-router";
import LoadingSpinner from "./LoadingSpinner";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
  // ANTES: const { user, isPending } = useAuth();
  const { user, loading: isPending } = useSupabaseAuth(); // NOVO

  if (isPending) {
    return <LoadingSpinner />;
  }

  if (!user) {
    // Se não houver utilizador, redireciona para a página inicial
    return <Navigate to="/" replace />;
  }

  // Se houver utilizador, renderiza a página protegida
  return <>{children}</>;
}
