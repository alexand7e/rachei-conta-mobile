import { useState, useEffect, useCallback } from 'react';
import { Expense, Group } from '../types';
import { useStorage } from './useStorage';
import { generateId } from '../utils/calculator';

export const useExpenses = () => {
  const { saveExpense, getExpenses, deleteExpense } = useStorage();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);

  // Carregar despesas ao inicializar
  useEffect(() => {
    loadExpenses();
  }, []);

  const loadExpenses = useCallback(() => {
    setLoading(true);
    try {
      const allExpenses = getExpenses();
      setExpenses(allExpenses);
    } catch (error) {
      console.error('Erro ao carregar despesas:', error);
    } finally {
      setLoading(false);
    }
  }, [getExpenses]);

  const createExpense = useCallback((
    description: string,
    amount: number,
    paidBy: string,
    groupId: string,
    date: Date = new Date()
  ): Expense | null => {
    try {
      const newExpense: Expense = {
        id: generateId(),
        description: description.trim(),
        amount: Math.round(amount * 100) / 100, // Arredondar para 2 casas decimais
        paidBy,
        groupId,
        date,
        splitType: 'equal', // MVP: apenas divisão igual
        createdAt: new Date(),
      };

      if (saveExpense(newExpense)) {
        setExpenses(prev => [...prev, newExpense]);
        return newExpense;
      }
      
      return null;
    } catch (error) {
      console.error('Erro ao criar despesa:', error);
      return null;
    }
  }, [saveExpense]);

  const updateExpense = useCallback((expenseId: string, updates: Partial<Expense>): boolean => {
    try {
      const updatedExpenses = expenses.map(expense => {
        if (expense.id === expenseId) {
          return {
            ...expense,
            ...updates,
            // Arredondar valor se estiver sendo atualizado
            ...(updates.amount && { amount: Math.round(updates.amount * 100) / 100 }),
          };
        }
        return expense;
      });

      const updatedExpense = updatedExpenses.find(e => e.id === expenseId);
      if (updatedExpense && saveExpense(updatedExpense)) {
        setExpenses(updatedExpenses);
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('Erro ao atualizar despesa:', error);
      return false;
    }
  }, [expenses, saveExpense]);

  const removeExpense = useCallback((expenseId: string): boolean => {
    try {
      if (deleteExpense(expenseId)) {
        setExpenses(prev => prev.filter(e => e.id !== expenseId));
        return true;
      }
      return false;
    } catch (error) {
      console.error('Erro ao remover despesa:', error);
      return false;
    }
  }, [deleteExpense]);

  const getExpensesByGroup = useCallback((groupId: string): Expense[] => {
    return expenses.filter(expense => expense.groupId === groupId);
  }, [expenses]);

  const getExpensesByParticipant = useCallback((participantId: string): Expense[] => {
    return expenses.filter(expense => expense.paidBy === participantId);
  }, [expenses]);

  const getTotalExpensesByGroup = useCallback((groupId: string): number => {
    const groupExpenses = getExpensesByGroup(groupId);
    return groupExpenses.reduce((total, expense) => total + expense.amount, 0);
  }, [getExpensesByGroup]);

  const getTotalExpensesByParticipant = useCallback((participantId: string): number => {
    const participantExpenses = getExpensesByParticipant(participantId);
    return participantExpenses.reduce((total, expense) => total + expense.amount, 0);
  }, [getExpensesByParticipant]);

  const getExpensesByDateRange = useCallback((
    groupId: string,
    startDate: Date,
    endDate: Date
  ): Expense[] => {
    return expenses.filter(expense => 
      expense.groupId === groupId &&
      expense.date >= startDate &&
      expense.date <= endDate
    );
  }, [expenses]);

  const getExpensesByCategory = useCallback((groupId: string, category?: string): Expense[] => {
    let groupExpenses = getExpensesByGroup(groupId);
    
    if (category && category !== 'all') {
      // MVP: implementar categorias futuramente
      // Por enquanto, retorna todas as despesas do grupo
    }
    
    return groupExpenses;
  }, [getExpensesByGroup]);

  const refreshExpenses = useCallback(() => {
    loadExpenses();
  }, [loadExpenses]);

  return {
    expenses,
    loading,
    loadExpenses,
    createExpense,
    updateExpense,
    removeExpense,
    getExpensesByGroup,
    getExpensesByParticipant,
    getTotalExpensesByGroup,
    getTotalExpensesByParticipant,
    getExpensesByDateRange,
    getExpensesByCategory,
    refreshExpenses,
  };
};
