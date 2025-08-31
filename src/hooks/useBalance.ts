import { useState, useEffect, useCallback, useMemo } from 'react';
import { Group, GroupBalance } from '../types';
import { calculateGroupBalance } from '../utils/calculator';
import { useExpenses } from './useExpenses';

export const useBalance = (groupId: string) => {
  const { getExpensesByGroup, expenses } = useExpenses();
  const [balance, setBalance] = useState<GroupBalance | null>(null);
  const [loading, setLoading] = useState(true);

  // Calcular balanço sempre que as despesas mudarem
  useEffect(() => {
    if (groupId) {
      calculateBalance();
    }
  }, [groupId, expenses]);

  const calculateBalance = useCallback(() => {
    setLoading(true);
    try {
      // Buscar grupo e despesas
      const groupExpenses = getExpensesByGroup(groupId);
      
      // Mock do grupo para MVP - será substituído pelo hook useGroups
      const mockGroup: Group = {
        id: groupId,
        name: 'Grupo',
        participants: [], // Será preenchido pelo useGroups
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Calcular balanço
      const groupBalance = calculateGroupBalance(mockGroup, groupExpenses);
      setBalance(groupBalance);
    } catch (error) {
      console.error('Erro ao calcular balanço:', error);
      setBalance(null);
    } finally {
      setLoading(false);
    }
  }, [groupId, getExpensesByGroup]);

  // Memoizar valores calculados
  const totalSpent = useMemo(() => balance?.totalSpent || 0, [balance]);
  const averagePerPerson = useMemo(() => balance?.averagePerPerson || 0, [balance]);
  const participantBalances = useMemo(() => balance?.participantBalances || {}, [balance]);
  const transfers = useMemo(() => balance?.transfers || [], [balance]);

  // Verificar se há dívidas pendentes
  const hasPendingDebts = useMemo(() => {
    return transfers.length > 0;
  }, [transfers]);

  // Verificar se o grupo está equilibrado
  const isBalanced = useMemo(() => {
    return Object.values(participantBalances).every(balance => Math.abs(balance) < 0.01);
  }, [participantBalances]);

  // Obter participantes com crédito (receberão dinheiro)
  const creditors = useMemo(() => {
    return Object.entries(participantBalances)
      .filter(([_, balance]) => balance > 0.01)
      .sort(([_, a], [__, b]) => b - a);
  }, [participantBalances]);

  // Obter participantes com débito (deverão dinheiro)
  const debtors = useMemo(() => {
    return Object.entries(participantBalances)
      .filter(([_, balance]) => balance < -0.01)
      .sort(([_, a], [__, b]) => a - b);
  }, [participantBalances]);

  // Calcular estatísticas do grupo
  const statistics = useMemo(() => {
    const totalParticipants = Object.keys(participantBalances).length;
    const participantsWithExpenses = Object.values(participantBalances).filter(balance => balance !== 0).length;
    
    return {
      totalParticipants,
      participantsWithExpenses,
      totalSpent,
      averagePerPerson,
      hasPendingDebts,
      isBalanced,
    };
  }, [participantBalances, totalSpent, averagePerPerson, hasPendingDebts, isBalanced]);

  // Marcar transferência como paga (MVP: remove da lista)
  const markTransferAsPaid = useCallback((from: string, to: string, amount: number) => {
    // MVP: implementar lógica de marcação como paga
    // Por enquanto, apenas recalcula o balanço
    calculateBalance();
  }, [calculateBalance]);

  // Recalcular balanço manualmente
  const refreshBalance = useCallback(() => {
    calculateBalance();
  }, [calculateBalance]);

  return {
    balance,
    loading,
    totalSpent,
    averagePerPerson,
    participantBalances,
    transfers,
    creditors,
    debtors,
    statistics,
    hasPendingDebts,
    isBalanced,
    markTransferAsPaid,
    refreshBalance,
  };
};
