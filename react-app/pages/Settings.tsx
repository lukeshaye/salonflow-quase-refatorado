import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import Layout from '@/react-app/components/Layout';
import { Settings as SettingsIcon, Clock, Plus, Trash2, X } from 'lucide-react';

interface BusinessHours {
  id?: number;
  day_of_week: number;
  start_time: string;
  end_time: string;
}

interface BusinessException {
  id?: number;
  exception_date: string;
  start_time?: string;
  end_time?: string;
  description: string;
}

const DAYS_OF_WEEK = [
  { value: 1, label: 'Segunda-feira' },
  { value: 2, label: 'Terça-feira' },
  { value: 3, label: 'Quarta-feira' },
  { value: 4, label: 'Quinta-feira' },
  { value: 5, label: 'Sexta-feira' },
  { value: 6, label: 'Sábado' },
  { value: 0, label: 'Domingo' },
];

export default function Settings() {
  const [businessHours, setBusinessHours] = useState<BusinessHours[]>([]);
  const [exceptions, setExceptions] = useState<BusinessException[]>([]);
  const [loading, setLoading] = useState(true);
  const [isExceptionModalOpen, setIsExceptionModalOpen] = useState(false);

  const {
    register: registerHours,
    handleSubmit: handleSubmitHours,
    formState: { isSubmitting: isSubmittingHours },
  } = useForm<BusinessHours>();

  const {
    register: registerException,
    handleSubmit: handleSubmitException,
    reset: resetException,
    formState: { errors: exceptionErrors, isSubmitting: isSubmittingException },
  } = useForm<BusinessException>();

  useEffect(() => {
    fetchBusinessHours();
    fetchExceptions();
  }, []);

  const fetchBusinessHours = async () => {
    try {
      const response = await fetch('/api/settings/business');
      const data = await response.json();
      setBusinessHours(data);
    } catch (error) {
      console.error('Erro ao carregar horários:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchExceptions = async () => {
    try {
      const response = await fetch('/api/settings/exceptions');
      const data = await response.json();
      setExceptions(data);
    } catch (error) {
      console.error('Erro ao carregar exceções:', error);
    }
  };

  const onSubmitHours = async (data: BusinessHours) => {
    try {
      const response = await fetch('/api/settings/business', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        await fetchBusinessHours();
      }
    } catch (error) {
      console.error('Erro ao salvar horário:', error);
    }
  };

  const onSubmitException = async (data: BusinessException) => {
    try {
      const response = await fetch('/api/settings/exceptions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        await fetchExceptions();
        handleCloseExceptionModal();
      }
    } catch (error) {
      console.error('Erro ao salvar exceção:', error);
    }
  };

  const handleDeleteException = async (exceptionId: number) => {
    if (!confirm('Tem certeza que deseja excluir esta exceção?')) return;

    try {
      const response = await fetch(`/api/settings/exceptions/${exceptionId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        await fetchExceptions();
      }
    } catch (error) {
      console.error('Erro ao excluir exceção:', error);
    }
  };

  const handleCloseExceptionModal = () => {
    setIsExceptionModalOpen(false);
    resetException();
  };

  const getBusinessHourForDay = (dayOfWeek: number) => {
    return businessHours.find(h => h.day_of_week === dayOfWeek);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-PT');
  };

  if (loading) {
    return (
      <Layout>
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="animate-pulse space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="bg-gray-200 rounded-lg h-32"></div>
            ))}
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="sm:flex sm:items-center">
          <div className="sm:flex-auto">
            <h1 className="text-3xl font-bold text-gray-900">Configurações</h1>
            <p className="mt-2 text-gray-600">Defina as configurações do seu estabelecimento</p>
          </div>
        </div>

        <div className="mt-8 space-y-8">
          {/* Horários de Funcionamento */}
          <div className="bg-white shadow-sm rounded-lg border border-gray-200">
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex items-center">
                <Clock className="w-5 h-5 text-gray-500 mr-2" />
                <h3 className="text-lg font-medium text-gray-900">Horários de Funcionamento</h3>
              </div>
            </div>
            <div className="px-6 py-6">
              <div className="space-y-4">
                {DAYS_OF_WEEK.map((day) => {
                  const existingHours = getBusinessHourForDay(day.value);
                  
                  return (
                    <form
                      key={day.value}
                      onSubmit={handleSubmitHours(onSubmitHours)}
                      className="flex items-center space-x-4"
                    >
                      <input
                        type="hidden"
                        {...registerHours('day_of_week', { valueAsNumber: true })}
                        value={day.value}
                      />
                      
                      <div className="w-32">
                        <label className="text-sm font-medium text-gray-700">
                          {day.label}
                        </label>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <input
                          type="time"
                          {...registerHours('start_time')}
                          defaultValue={existingHours?.start_time || ''}
                          className="border-gray-300 rounded-md shadow-sm focus:ring-pink-500 focus:border-pink-500 text-sm"
                        />
                        <span className="text-gray-500">até</span>
                        <input
                          type="time"
                          {...registerHours('end_time')}
                          defaultValue={existingHours?.end_time || ''}
                          className="border-gray-300 rounded-md shadow-sm focus:ring-pink-500 focus:border-pink-500 text-sm"
                        />
                      </div>
                      
                      <button
                        type="submit"
                        disabled={isSubmittingHours}
                        className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-gradient-to-r from-pink-500 to-violet-500 hover:from-pink-600 hover:to-violet-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-pink-500 disabled:opacity-50"
                      >
                        {isSubmittingHours ? 'Salvando...' : 'Salvar'}
                      </button>
                    </form>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Exceções */}
          <div className="bg-white shadow-sm rounded-lg border border-gray-200">
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <SettingsIcon className="w-5 h-5 text-gray-500 mr-2" />
                  <h3 className="text-lg font-medium text-gray-900">Exceções e Feriados</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsExceptionModalOpen(true)}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-gradient-to-r from-pink-500 to-violet-500 hover:from-pink-600 hover:to-violet-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-pink-500"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Nova Exceção
                </button>
              </div>
            </div>
            <div className="px-6 py-6">
              {exceptions.length === 0 ? (
                <div className="text-center py-8">
                  <SettingsIcon className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">Nenhuma exceção</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Adicione feriados ou dias com horários especiais.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {exceptions.map((exception) => (
                    <div
                      key={exception.id}
                      className="flex items-center justify-between p-4 border border-gray-200 rounded-lg"
                    >
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {formatDate(exception.exception_date)}
                        </p>
                        <p className="text-sm text-gray-600">{exception.description}</p>
                        {exception.start_time && exception.end_time && (
                          <p className="text-sm text-gray-500">
                            {exception.start_time} - {exception.end_time}
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() => handleDeleteException(exception.id!)}
                        className="text-red-600 hover:text-red-900"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Modal para nova exceção */}
        {isExceptionModalOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
              <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={handleCloseExceptionModal}></div>

              <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
                <form onSubmit={handleSubmitException(onSubmitException)}>
                  <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-medium text-gray-900">Nova Exceção</h3>
                      <button
                        type="button"
                        onClick={handleCloseExceptionModal}
                        className="text-gray-400 hover:text-gray-600"
                      >
                        <X className="w-6 h-6" />
                      </button>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label htmlFor="exception_date" className="block text-sm font-medium text-gray-700">
                          Data *
                        </label>
                        <input
                          type="date"
                          {...registerException('exception_date', { required: 'Data é obrigatória' })}
                          className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-pink-500 focus:border-pink-500 sm:text-sm"
                        />
                        {exceptionErrors.exception_date && (
                          <p className="mt-1 text-sm text-red-600">{exceptionErrors.exception_date.message}</p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="description" className="block text-sm font-medium text-gray-700">
                          Descrição *
                        </label>
                        <input
                          type="text"
                          {...registerException('description', { required: 'Descrição é obrigatória' })}
                          placeholder="Ex: Feriado Nacional, Evento Especial..."
                          className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-pink-500 focus:border-pink-500 sm:text-sm"
                        />
                        {exceptionErrors.description && (
                          <p className="mt-1 text-sm text-red-600">{exceptionErrors.description.message}</p>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label htmlFor="start_time" className="block text-sm font-medium text-gray-700">
                            Hora Início
                          </label>
                          <input
                            type="time"
                            {...registerException('start_time')}
                            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-pink-500 focus:border-pink-500 sm:text-sm"
                          />
                          <p className="mt-1 text-xs text-gray-500">Deixe vazio se fechado</p>
                        </div>

                        <div>
                          <label htmlFor="end_time" className="block text-sm font-medium text-gray-700">
                            Hora Fim
                          </label>
                          <input
                            type="time"
                            {...registerException('end_time')}
                            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-pink-500 focus:border-pink-500 sm:text-sm"
                          />
                          <p className="mt-1 text-xs text-gray-500">Deixe vazio se fechado</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                    <button
                      type="submit"
                      disabled={isSubmittingException}
                      className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-gradient-to-r from-pink-500 to-violet-500 text-base font-medium text-white hover:from-pink-600 hover:to-violet-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-pink-500 sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50"
                    >
                      {isSubmittingException ? 'Salvando...' : 'Criar'}
                    </button>
                    <button
                      type="button"
                      onClick={handleCloseExceptionModal}
                      className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-pink-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                    >
                      Cancelar
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
