import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useSupabaseAuth } from '@/react-app/auth/SupabaseAuthProvider';
import LoadingSpinner from '@/react-app/components/LoadingSpinner';

export default function AuthCallback() {
  const navigate = useNavigate();
  const { user, loading } = useSupabaseAuth();

  useEffect(() => {
    // O SupabaseAuthProvider já está a tratar da sessão.
    // Este componente apenas espera que o estado de autenticação seja resolvido
    // e depois redireciona o utilizador.
    if (!loading) {
      if (user) {
        // Se o utilizador estiver autenticado, vai para o dashboard
        navigate('/dashboard', { replace: true });
      } else {
        // Se por algum motivo o login falhar, volta para a página inicial
        navigate('/', { replace: true });
      }
    }
  }, [user, loading, navigate]);

  // Exibe um spinner enquanto a sessão está a ser processada pelo provider.
  return <LoadingSpinner />;
}
