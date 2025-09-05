import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuth } from '@getmocha/users-service/react'; // Importar para obter o ID do utilizador
import { supabase } from '../supabaseClient'; // Importar o nosso cliente Supabase
import Layout from '@/react-app/components/Layout';
import { DollarSign, TrendingUp, TrendingDown, Download, Plus, Edit, Trash2, X, FileText } from 'lucide-react';
import type { FinancialEntryType, CreateFinancialEntryType } from '@/shared/types';
import { CreateFinancialEntrySchema } from '@/shared/types';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface FinancialFormData extends CreateFinancialEntryType {}

export default function Financial() {
  const { user } = useAuth(); // Obter o utilizador autenticado
  const [entries, setEntries] = useState<FinancialEntryType[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<FinancialEntryType | null>(null);
  const [kpis, setKpis] = useState({
    monthlyRevenue: 0,
    monthlyExpenses: 0,
    netProfit: 0,
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FinancialFormData>({
    resolver: zodResolver(CreateFinancialEntrySchema),
  });

  useEffect(() => {
    if (user) {
      // Carregar tanto as entradas como os KPIs quando o utilizador estiver disponível
      fetchEntriesAndKPIs();
    }
  }, [user]);

  const fetchEntriesAndKPIs = async () => {
    if (!user) return;
    setLoading(true);
    try {
      // Executar ambas as buscas em paralelo para maior eficiência
      await Promise.all([
        fetchEntries(),
        fetchKPIs()
      ]);
    } catch (error) {
      console.error("Erro ao carregar dados financeiros:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchEntries = async () => {
    if (!user) return;
    // ANTES: const response = await fetch('/api/financial/entries');
    // AGORA:
    const { data, error } = await supabase
      .from('financial_entries')
      .select('*')
      .eq('user_id', user.id)
      .order('entry_date', { ascending: false });

    if (error) throw error;
    if (data) setEntries(data);
  };

  const fetchKPIs = async () => {
    if (!user) return;
    
    const currentMonth = new Date().toISOString().slice(0, 7); // Formato YYYY-MM

    // Buscar todas as entradas do mês atual
    const { data: monthlyEntries, error } = await supabase
      .from('financial_entries')
      .select('amount, type')
      .eq('user_id', user.id)
      .like('entry_date', `${currentMonth}%`);

    if (error) throw error;

    // Calcular KPIs no frontend
    let monthlyRevenue = 0;
    let monthlyExpenses = 0;

    if (monthlyEntries) {
      for (const entry of monthlyEntries) {
        if (entry.type === 'receita') {
          monthlyRevenue += entry.amount;
        } else if (entry.type === 'despesa') {
          monthlyExpenses += entry.amount;
        }
      }
    }
    
    setKpis({
      monthlyRevenue,
      monthlyExpenses,
      netProfit: monthlyRevenue - monthlyExpenses,
    });
  };

  const onSubmit = async (formData: FinancialFormData) => {
    if (!user) return;
    
    // Converter o valor para cêntimos
    const entryData = {
      ...formData,
      amount: Math.round(Number(formData.amount) * 100),
    };

    try {
      if (editingEntry) {
        // Lógica de ATUALIZAÇÃO (UPDATE)
        const { error } = await supabase
          .from('financial_entries')
          .update(entryData)
          .eq('id', editingEntry.id)
          .eq('user_id', user.id);
        if (error) throw error;
      } else {
        // Lógica de CRIAÇÃO (INSERT)
        const { error } = await supabase
          .from('financial_entries')
          .insert([{ ...entryData, user_id: user.id }]);
        if (error) throw error;
      }

      await fetchEntriesAndKPIs(); // Recarregar tudo
      handleCloseModal();
    } catch (error) {
      console.error('Erro ao salvar entrada financeira:', error);
    }
  };

  const handleDeleteEntry = async (entryId: number) => {
    if (!user || !window.confirm('Tem certeza que deseja excluir esta entrada?')) return;

    try {
      const { error } = await supabase
        .from('financial_entries')
        .delete()
        .eq('id', entryId)
        .eq('user_id', user.id);
      
      if (error) throw error;

      await fetchEntriesAndKPIs(); // Recarregar tudo
    } catch (error) {
      console.error('Erro ao excluir entrada financeira:', error);
    }
  };

  // --- Funções auxiliares (sem alterações na lógica principal) ---

  const handleEditEntry = (entry: FinancialEntryType) => {
    setEditingEntry(entry);
    reset({
      description: entry.description,
      amount: entry.amount / 100, // Converter de cêntimos para o formulário
      type: entry.type,
      entry_type: entry.entry_type,
      entry_date: entry.entry_date.split('T')[0], // Garantir formato YYYY-MM-DD
    });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingEntry(null);
    reset();
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-PT', {
      style: 'currency',
      currency: 'EUR'
    }).format(value / 100);
  };

  const formatDate = (dateString: string) => {
    // Adicionar T00:00:00 para evitar problemas de fuso horário
    return new Date(`${dateString}T00:00:00`).toLocaleDateString('pt-PT');
  };

  const exportData = () => {
    const csvContent = [
      ['Data', 'Descrição', 'Tipo', 'Valor'].join(','),
      ...entries.map(entry => [
        entry.entry_date,
        `"${entry.description}"`,
        entry.type,
        (entry.amount / 100).toFixed(2)
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `financeiro_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    window.URL.revokeObjectURL(url);
  };

  const handleExportPDF = async () => {
    const doc = new jsPDF();
    const currentDate = new Date();
    const monthNames = [
      'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
      'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
    ];
    const monthName = monthNames[currentDate.getMonth()];
    const year = currentDate.getFullYear();

    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.text(`Relatório Financeiro - ${monthName} ${year}`, 14, 20);

    const summaryData = [
      ['Receitas do Mês', formatCurrency(kpis.monthlyRevenue)],
      ['Despesas do Mês', formatCurrency(kpis.monthlyExpenses)],
      ['Lucro Líquido', formatCurrency(kpis.netProfit)]
    ];

    autoTable(doc, {
      head: [['Descrição', 'Valor']],
      body: summaryData,
      startY: 35,
      theme: 'grid',
    });

    const entriesData = entries.map(entry => [
      formatDate(entry.entry_date),
      entry.description,
      entry.type === 'receita' ? 'Receita' : 'Despesa',
      `${entry.type === 'receita' ? '+' : '-'}${formatCurrency(Math.abs(entry.amount))}`
    ]);

    const finalY = (doc as any).lastAutoTable?.finalY || 80;

    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Detalhes dos Lançamentos', 14, finalY + 20);

    autoTable(doc, {
      head: [['Data', 'Descrição', 'Tipo', 'Valor']],
      body: entriesData,
      startY: finalY + 30,
      theme: 'grid',
    });

    const fileName = `relatorio_financeiro_${monthName.toLowerCase()}_${year}.pdf`;
    doc.save(fileName);
  };

  // O JSX (a parte visual do componente) permanece exatamente o mesmo.
  return (
    <Layout>
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="sm:flex sm:items-center">
          <div className="sm:flex-auto">
            <h1 className="text-3xl font-bold text-gray-900">Financeiro</h1>
            <p className="mt-2 text-gray-600">Controle completo das suas finanças</p>
          </div>
          <div className="mt-4 sm:mt-0 sm:ml-16 sm:flex-none space-x-3">
            <button
              type="button"
              onClick={exportData}
              className="inline-flex items-center justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:ring-offset-2"
            >
              <Download className="w-4 h-4 mr-2" />
              Exportar CSV
            </button>
            <button
              type="button"
              onClick={handleExportPDF}
              className="inline-flex items-center justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:ring-offset-2"
            >
              <FileText className="w-4 h-4 mr-2" />
              Exportar PDF
            </button>
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center justify-center rounded-md border border-transparent bg-gradient-to-r from-pink-500 to-violet-500 px-4 py-2 text-sm font-medium text-white shadow-sm hover:from-pink-600 hover:to-violet-600 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:ring-offset-2"
            >
              <Plus className="w-4 h-4 mr-2" />
              Nova Entrada
            </button>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <div className="bg-white overflow-hidden shadow-sm rounded-lg border border-gray-200">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="bg-green-100 rounded-md p-3">
                    <TrendingUp className="h-6 w-6 text-green-600" />
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Receitas do Mês</dt>
                    <dd className="text-lg font-semibold text-gray-900">{formatCurrency(kpis.monthlyRevenue)}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
          <div className="bg-white overflow-hidden shadow-sm rounded-lg border border-gray-200">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="bg-red-100 rounded-md p-3">
                    <TrendingDown className="h-6 w-6 text-red-600" />
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Despesas do Mês</dt>
                    <dd className="text-lg font-semibold text-gray-900">{formatCurrency(kpis.monthlyExpenses)}</dd>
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
                    <DollarSign className="h-6 w-6 text-blue-600" />
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Lucro Líquido</dt>
                    <dd className="text-lg font-semibold text-gray-900">{formatCurrency(kpis.netProfit)}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8">
          <div className="bg-white shadow-sm rounded-lg border border-gray-200">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Lançamentos Recentes</h3>
            </div>
            {loading ? (
              <div className="text-center py-12">Carregando...</div>
            ) : entries.length === 0 ? (
              <div className="text-center py-12">
                <DollarSign className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">Nenhuma entrada financeira</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Comece registrando uma receita ou despesa.
                </p>
              </div>
            ) : (
              <div className="overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Data</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Descrição</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tipo</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Valor</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {entries.map((entry) => (
                      <tr key={entry.id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{formatDate(entry.entry_date)}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{entry.description}</td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${entry.type === 'receita' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                            {entry.type === 'receita' ? 'Receita' : 'Despesa'}
                          </span>
                        </td>
                        <td className={`px-6 py-4 whitespace-nowrap text-sm font-medium ${entry.type === 'receita' ? 'text-green-600' : 'text-red-600'}`}>
                          {entry.type === 'receita' ? '+' : '-'}{formatCurrency(entry.amount)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <button onClick={() => handleEditEntry(entry)} className="text-indigo-600 hover:text-indigo-900 mr-3"><Edit className="w-4 h-4" /></button>
                          <button onClick={() => handleDeleteEntry(entry.id!)} className="text-red-600 hover:text-red-900"><Trash2 className="w-4 h-4" /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {isModalOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
              <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={handleCloseModal}></div>
              <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
                <form onSubmit={handleSubmit(onSubmit)}>
                  <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-medium text-gray-900">{editingEntry ? 'Editar Entrada' : 'Nova Entrada'}</h3>
                      <button type="button" onClick={handleCloseModal} className="text-gray-400 hover:text-gray-600"><X className="w-6 h-6" /></button>
                    </div>
                    <div className="space-y-4">
                      <div>
                        <label htmlFor="description" className="block text-sm font-medium text-gray-700">Descrição *</label>
                        <input type="text" {...register('description')} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-pink-500 focus:border-pink-500 sm:text-sm" />
                        {errors.description && <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>}
                      </div>
                      <div>
                        <label htmlFor="amount" className="block text-sm font-medium text-gray-700">Valor (€) *</label>
                        <input type="number" step="0.01" {...register('amount', { valueAsNumber: true })} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-pink-500 focus:border-pink-500 sm:text-sm" />
                        {errors.amount && <p className="mt-1 text-sm text-red-600">{errors.amount.message}</p>}
                      </div>
                      <div>
                        <label htmlFor="type" className="block text-sm font-medium text-gray-700">Tipo *</label>
                        <select {...register('type')} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-pink-500 focus:border-pink-500 sm:text-sm">
                          <option value="">Selecione...</option>
                          <option value="receita">Receita</option>
                          <option value="despesa">Despesa</option>
                        </select>
                        {errors.type && <p className="mt-1 text-sm text-red-600">{errors.type.message}</p>}
                      </div>
                      <div>
                        <label htmlFor="entry_type" className="block text-sm font-medium text-gray-700">Frequência *</label>
                        <select {...register('entry_type')} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-pink-500 focus:border-pink-500 sm:text-sm">
                          <option value="">Selecione...</option>
                          <option value="pontual">Pontual</option>
                          <option value="fixa">Fixa</option>
                        </select>
                        {errors.entry_type && <p className="mt-1 text-sm text-red-600">{errors.entry_type.message}</p>}
                      </div>
                      <div>
                        <label htmlFor="entry_date" className="block text-sm font-medium text-gray-700">Data *</label>
                        <input type="date" {...register('entry_date')} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-pink-500 focus:border-pink-500 sm:text-sm" />
                        {errors.entry_date && <p className="mt-1 text-sm text-red-600">{errors.entry_date.message}</p>}
                      </div>
                    </div>
                  </div>
                  <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                    <button type="submit" disabled={isSubmitting} className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-gradient-to-r from-pink-500 to-violet-500 text-base font-medium text-white hover:from-pink-600 hover:to-violet-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-pink-500 sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50">
                      {isSubmitting ? 'Salvando...' : (editingEntry ? 'Atualizar' : 'Criar')}
                    </button>
                    <button type="button" onClick={handleCloseModal} className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-pink-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm">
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
