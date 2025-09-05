import { useState, useEffect } from 'react';
import Layout from '@/react-app/components/Layout';
import { Calendar, DollarSign, TrendingUp, MessageCircle } from 'lucide-react';
import type { DashboardKPIs, WeeklyEarning, ServicePopularity, ProfessionalPerformance, AppointmentType } from '@/shared/types';

export default function Dashboard() {
  const [kpis, setKpis] = useState<DashboardKPIs | null>(null);
  const [todayAppointments, setTodayAppointments] = useState<AppointmentType[]>([]);
  const [weeklyEarnings, setWeeklyEarnings] = useState<WeeklyEarning[]>([]);
  const [popularServices, setPopularServices] = useState<ServicePopularity[]>([]);
  const [professionalPerformance, setProfessionalPerformance] = useState<ProfessionalPerformance[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [kpisRes, appointmentsRes, weeklyRes, servicesRes, performanceRes] = await Promise.all([
        fetch('/api/dashboard/kpis'),
        fetch('/api/dashboard/today-appointments'),
        fetch('/api/dashboard/weekly-earnings'),
        fetch('/api/dashboard/popular-services'),
        fetch('/api/dashboard/professional-performance')
      ]);

      const [kpisData, appointmentsData, weeklyData, servicesData, performanceData] = await Promise.all([
        kpisRes.json(),
        appointmentsRes.json(),
        weeklyRes.json(),
        servicesRes.json(),
        performanceRes.json()
      ]);

      setKpis(kpisData);
      setTodayAppointments(appointmentsData);
      setWeeklyEarnings(weeklyData);
      setPopularServices(servicesData);
      setProfessionalPerformance(performanceData);
    } catch (error) {
      console.error('Erro ao carregar dados do dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-PT', {
      style: 'currency',
      currency: 'EUR'
    }).format(value / 100);
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('pt-PT', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const sendWhatsAppReminder = (appointment: AppointmentType) => {
    const message = `Olá ${appointment.client_name}! Lembrete do seu agendamento para ${appointment.service} hoje às ${formatTime(appointment.appointment_date)} com ${appointment.professional}. Até já! 😊`;
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  if (loading) {
    return (
      <Layout>
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="animate-pulse space-y-6">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-gray-200 rounded-lg h-24"></div>
              ))}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-gray-200 rounded-lg h-96"></div>
              <div className="bg-gray-200 rounded-lg h-96"></div>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Visão Geral</h1>
          <p className="mt-2 text-gray-600">Acompanhe o desempenho do seu negócio</p>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 mb-8">
          <div className="bg-white overflow-hidden shadow-sm rounded-lg border border-gray-200">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="bg-green-100 rounded-md p-3">
                    <DollarSign className="h-6 w-6 text-green-600" />
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Ganhos do Dia</dt>
                    <dd className="text-lg font-semibold text-gray-900">
                      {kpis ? formatCurrency(kpis.dailyEarnings) : '€0,00'}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow-sm rounded-lg border border-gray-200">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="bg-blue-100 rounded-md p-3">
                    <Calendar className="h-6 w-6 text-blue-600" />
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Agendamentos Hoje</dt>
                    <dd className="text-lg font-semibold text-gray-900">
                      {kpis ? kpis.dailyAppointments : 0}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow-sm rounded-lg border border-gray-200">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="bg-purple-100 rounded-md p-3">
                    <TrendingUp className="h-6 w-6 text-purple-600" />
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Ticket Médio</dt>
                    <dd className="text-lg font-semibold text-gray-900">
                      {kpis ? formatCurrency(kpis.avgTicket) : '€0,00'}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Today's Appointments */}
          <div className="bg-white shadow-sm rounded-lg border border-gray-200">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Agendamentos de Hoje</h3>
            </div>
            <div className="divide-y divide-gray-200 max-h-96 overflow-y-auto">
              {todayAppointments.length === 0 ? (
                <div className="px-6 py-8 text-center text-gray-500">
                  Nenhum agendamento para hoje
                </div>
              ) : (
                todayAppointments.map((appointment) => (
                  <div key={appointment.id} className="px-6 py-4 hover:bg-gray-50">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium text-gray-900">
                            {formatTime(appointment.appointment_date)} - {appointment.client_name}
                          </p>
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            appointment.is_confirmed 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {appointment.is_confirmed ? 'Confirmado' : 'Pendente'}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">
                          {appointment.service} • {appointment.professional} • {formatCurrency(appointment.price)}
                        </p>
                      </div>
                      <button
                        onClick={() => sendWhatsAppReminder(appointment)}
                        className="ml-4 inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded-md text-green-700 bg-green-100 hover:bg-green-200 transition-colors"
                      >
                        <MessageCircle className="w-3 h-3 mr-1" />
                        Lembrete
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Weekly Earnings Chart */}
          <div className="bg-white shadow-sm rounded-lg border border-gray-200">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Ganhos da Semana</h3>
            </div>
            <div className="p-6">
              {weeklyEarnings.length === 0 ? (
                <div className="text-center text-gray-500 py-8">
                  Sem dados para exibir
                </div>
              ) : (
                <div className="space-y-3">
                  {weeklyEarnings.map((day, index) => {
                    const maxEarnings = Math.max(...weeklyEarnings.map(d => d.earnings));
                    const percentage = maxEarnings > 0 ? (day.earnings / maxEarnings) * 100 : 0;
                    
                    return (
                      <div key={index} className="flex items-center">
                        <div className="w-16 text-xs text-gray-600">
                          {new Date(day.entry_date).toLocaleDateString('pt-PT', { 
                            day: '2-digit', 
                            month: '2-digit' 
                          })}
                        </div>
                        <div className="flex-1 mx-3">
                          <div className="bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-gradient-to-r from-green-400 to-green-600 h-2 rounded-full transition-all duration-300"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                        <div className="w-20 text-xs font-medium text-right">
                          {formatCurrency(day.earnings)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
          {/* Popular Services */}
          <div className="bg-white shadow-sm rounded-lg border border-gray-200">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Serviços Populares</h3>
            </div>
            <div className="p-6">
              {popularServices.length === 0 ? (
                <div className="text-center text-gray-500 py-8">
                  Sem dados para exibir
                </div>
              ) : (
                <div className="space-y-3">
                  {popularServices.map((service, index) => {
                    const maxCount = Math.max(...popularServices.map(s => s.count));
                    const percentage = maxCount > 0 ? (service.count / maxCount) * 100 : 0;
                    
                    return (
                      <div key={index} className="flex items-center">
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-gray-900">{service.service}</span>
                            <span className="text-sm text-gray-600">{service.count}</span>
                          </div>
                          <div className="mt-1 bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-gradient-to-r from-blue-400 to-blue-600 h-2 rounded-full transition-all duration-300"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Professional Performance */}
          <div className="bg-white shadow-sm rounded-lg border border-gray-200">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Desempenho por Profissional</h3>
            </div>
            <div className="p-6">
              {professionalPerformance.length === 0 ? (
                <div className="text-center text-gray-500 py-8">
                  Sem dados para exibir
                </div>
              ) : (
                <div className="space-y-3">
                  {professionalPerformance.map((prof, index) => {
                    const maxCount = Math.max(...professionalPerformance.map(p => p.count));
                    const percentage = maxCount > 0 ? (prof.count / maxCount) * 100 : 0;
                    
                    return (
                      <div key={index} className="flex items-center">
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-gray-900">{prof.professional}</span>
                            <span className="text-sm text-gray-600">{prof.count}</span>
                          </div>
                          <div className="mt-1 bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-gradient-to-r from-purple-400 to-purple-600 h-2 rounded-full transition-all duration-300"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
