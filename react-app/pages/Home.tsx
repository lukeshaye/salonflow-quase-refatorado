import { useSupabaseAuth } from "@/react-app/auth/SupabaseAuthProvider"; // NOVO
import { supabase } from "@/react-app/supabaseClient"; // NOVO
import { useEffect } from "react";
import { Navigate } from "react-router";
import { Scissors, Calendar, DollarSign, Users, Shield, Smartphone } from 'lucide-react';
import LoadingSpinner from "@/react-app/components/LoadingSpinner";

export default function Home() {
  const { user, loading: isPending } = useSupabaseAuth(); // NOVO: Usa o nosso hook

  // NOVO: Função para iniciar o login com o Google via Supabase
  const handleLogin = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        // A URL para a qual o Google deve redirecionar após o login.
        // Deve ser a mesma que configurou no seu dashboard Supabase.
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (error) {
      console.error("Erro ao fazer login:", error);
    }
  };

  useEffect(() => {
    const link = document.createElement('link');
    link.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap';
    link.rel = 'stylesheet';
    document.head.appendChild(link);
  }, []);

  if (isPending) {
    return <LoadingSpinner />;
  }

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900">
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-purple-600/20 backdrop-blur-3xl"></div>
        
        <nav className="relative z-10 px-6 py-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-white/10 backdrop-blur-lg rounded-xl p-3">
                <Scissors className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-white">SalonFlow</h1>
            </div>
            <button
              onClick={handleLogin} // ATUALIZADO
              className="bg-white/10 backdrop-blur-lg border border-white/20 text-white px-6 py-2 rounded-xl hover:bg-white/20 transition-all duration-300 font-medium"
            >
              Entrar
            </button>
          </div>
        </nav>

        <div className="relative z-10 px-6 py-20">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
              Gestão Completa para seu
              <span className="block bg-gradient-to-r from-pink-400 to-violet-400 bg-clip-text text-transparent">
                Negócio de Beleza
              </span>
            </h1>
            <p className="text-xl text-blue-100 mb-10 max-w-2xl mx-auto leading-relaxed">
              Sistema unificado para salões, clínicas e estúdios. Gerencie agendamentos, 
              finanças, produtos e equipa numa única plataforma moderna e intuitiva.
            </p>
            <button
              onClick={handleLogin} // ATUALIZADO
              className="bg-gradient-to-r from-pink-500 to-violet-500 text-white px-8 py-4 rounded-2xl text-lg font-semibold hover:from-pink-600 hover:to-violet-600 transition-all duration-300 shadow-2xl hover:shadow-pink-500/25 transform hover:scale-105"
            >
              Começar Agora
            </button>
          </div>
        </div>
      </div>

      <div className="relative py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-white text-center mb-16">
            Tudo o que precisa para gerir o seu negócio
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { icon: Calendar, title: "Agendamentos Inteligentes", description: "Gerencie todos os agendamentos com calendário interativo e lembretes automáticos via WhatsApp." },
              { icon: DollarSign, title: "Controlo Financeiro", description: "Acompanhe receitas, despesas e lucros com relatórios detalhados e gráficos em tempo real." },
              { icon: Users, title: "Gestão de Equipa", description: "Organize horários dos profissionais, férias e exceções com total flexibilidade." },
              { icon: Shield, title: "Dados Seguros", description: "Todos os seus dados protegidos com encriptação avançada e backups automáticos." },
              { icon: Smartphone, title: "Acesso Mobile", description: "Interface totalmente responsiva para gerir o negócio em qualquer dispositivo." },
              { icon: Scissors, title: "Produtos & Serviços", description: "Catálogo completo dos seus produtos e serviços com controlo de inventário." }
            ].map((feature, index) => (
              <div key={index} className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all duration-300">
                <div className="bg-gradient-to-r from-pink-500 to-violet-500 w-12 h-12 rounded-xl flex items-center justify-center mb-4">
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-3">{feature.title}</h3>
                <p className="text-blue-100 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="relative py-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-3xl p-12">
            <h2 className="text-4xl font-bold text-white mb-6">Pronto para transformar o seu negócio?</h2>
            <p className="text-xl text-blue-100 mb-8">Junte-se a centenas de profissionais que já escolheram o SalonFlow</p>
            <button
              onClick={handleLogin} // ATUALIZADO
              className="bg-gradient-to-r from-pink-500 to-violet-500 text-white px-10 py-4 rounded-2xl text-lg font-semibold hover:from-pink-600 hover:to-violet-600 transition-all duration-300 shadow-2xl hover:shadow-pink-500/25 transform hover:scale-105"
            >
              Experimentar Grátis
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
