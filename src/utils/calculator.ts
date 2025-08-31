import { Group, Expense, Participant, GroupBalance, Balance } from '../types';

/**
 * Calcula o balanço total de um grupo
 */
export const calculateGroupBalance = (
  group: Group,
  expenses: Expense[]
): GroupBalance => {
  // Filtrar despesas do grupo
  const groupExpenses = expenses.filter(expense => expense.groupId === group.id);
  
  // Calcular total gasto
  const totalSpent = groupExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  
  // Calcular custo médio por pessoa
  const averagePerPerson = totalSpent / group.participants.length;
  
  // Calcular balanço individual de cada participante
  const participantBalances: { [key: string]: number } = {};
  
  group.participants.forEach(participant => {
    // Total que o participante pagou
    const totalPaid = groupExpenses
      .filter(expense => expense.paidBy === participant.id)
      .reduce((sum, expense) => sum + expense.amount, 0);
    
    // Balanço = pagou - deve
    participantBalances[participant.id] = totalPaid - averagePerPerson;
  });
  
  // Calcular transferências necessárias
  const transfers = calculateOptimalTransfers(participantBalances, group.participants);
  
  return {
    groupId: group.id,
    totalSpent,
    averagePerPerson,
    participantBalances,
    transfers,
  };
};

/**
 * Calcula as transferências ótimas para zerar as contas
 * Algoritmo: sempre transferir da pessoa com maior crédito para a com maior débito
 */
const calculateOptimalTransfers = (
  balances: { [key: string]: number },
  participants: Participant[]
): Balance[] => {
  const transfers: Balance[] = [];
  
  // Criar arrays de créditos e débitos
  const credits: { participantId: string; amount: number }[] = [];
  const debts: { participantId: string; amount: number }[] = [];
  
  Object.entries(balances).forEach(([participantId, balance]) => {
    if (balance > 0) {
      credits.push({ participantId, amount: balance });
    } else if (balance < 0) {
      debts.push({ participantId, amount: Math.abs(balance) });
    }
  });
  
  // Ordenar por valor (maior para menor)
  credits.sort((a, b) => b.amount - a.amount);
  debts.sort((a, b) => b.amount - a.amount);
  
  let creditIndex = 0;
  let debtIndex = 0;
  
  while (creditIndex < credits.length && debtIndex < debts.length) {
    const credit = credits[creditIndex];
    const debt = debts[debtIndex];
    
    const transferAmount = Math.min(credit.amount, debt.amount);
    
    if (transferAmount > 0.01) { // Evitar transferências muito pequenas
      transfers.push({
        from: debt.participantId,
        to: credit.participantId,
        amount: transferAmount,
      });
      
      credit.amount -= transferAmount;
      debt.amount -= transferAmount;
    }
    
    if (credit.amount < 0.01) creditIndex++;
    if (debt.amount < 0.01) debtIndex++;
  }
  
  return transfers;
};

/**
 * Formata valor monetário para exibição
 */
export const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
};

/**
 * Formata data para exibição
 */
export const formatDate = (date: Date): string => {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
};

/**
 * Gera ID único para entidades
 */
export const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};
