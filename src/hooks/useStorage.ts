import { useState, useEffect, useCallback } from 'react';
import { MMKV } from 'react-native-mmkv';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Group, Expense, Participant } from '../types';
import { STORAGE_KEYS } from '../constants';

// Inicializar MMKV
const storage = new MMKV();

/**
 * Hook para gerenciar armazenamento local com fallback para AsyncStorage
 */
export const useStorage = () => {
  const [isInitialized, setIsInitialized] = useState(false);

  // Inicializar dados do AsyncStorage para MMKV (migração)
  useEffect(() => {
    const initializeStorage = async () => {
      try {
        // Migrar dados existentes do AsyncStorage para MMKV
        const groups = await AsyncStorage.getItem(STORAGE_KEYS.GROUPS);
        const expenses = await AsyncStorage.getItem(STORAGE_KEYS.EXPENSES);
        const participants = await AsyncStorage.getItem(STORAGE_KEYS.PARTICIPANTS);

        if (groups && !storage.contains(STORAGE_KEYS.GROUPS)) {
          storage.set(STORAGE_KEYS.GROUPS, groups);
        }
        if (expenses && !storage.contains(STORAGE_KEYS.EXPENSES)) {
          storage.set(STORAGE_KEYS.EXPENSES, expenses);
        }
        if (participants && !storage.contains(STORAGE_KEYS.PARTICIPANTS)) {
          storage.set(STORAGE_KEYS.PARTICIPANTS, participants);
        }

        setIsInitialized(true);
      } catch (error) {
        console.error('Erro ao inicializar storage:', error);
        setIsInitialized(true);
      }
    };

    initializeStorage();
  }, []);

  // Funções para grupos
  const saveGroup = useCallback((group: Group) => {
    try {
      const groups = getGroups();
      const existingIndex = groups.findIndex(g => g.id === group.id);
      
      if (existingIndex >= 0) {
        groups[existingIndex] = group;
      } else {
        groups.push(group);
      }
      
      storage.set(STORAGE_KEYS.GROUPS, JSON.stringify(groups));
      return true;
    } catch (error) {
      console.error('Erro ao salvar grupo:', error);
      return false;
    }
  }, []);

  const getGroups = useCallback((): Group[] => {
    try {
      const data = storage.getString(STORAGE_KEYS.GROUPS);
      if (data) {
        const groups = JSON.parse(data);
        return groups.map((group: any) => ({
          ...group,
          createdAt: new Date(group.createdAt),
          updatedAt: new Date(group.updatedAt),
          participants: group.participants.map((p: any) => ({
            ...p,
            createdAt: new Date(p.createdAt),
          })),
        }));
      }
      return [];
    } catch (error) {
      console.error('Erro ao buscar grupos:', error);
      return [];
    }
  }, []);

  const deleteGroup = useCallback((groupId: string) => {
    try {
      const groups = getGroups().filter(g => g.id !== groupId);
      storage.set(STORAGE_KEYS.GROUPS, JSON.stringify(groups));
      
      // Remover despesas e participantes relacionados
      const expenses = getExpenses().filter(e => e.groupId !== groupId);
      const participants = getParticipants().filter(p => p.groupId !== groupId);
      
      storage.set(STORAGE_KEYS.EXPENSES, JSON.stringify(expenses));
      storage.set(STORAGE_KEYS.PARTICIPANTS, JSON.stringify(participants));
      
      return true;
    } catch (error) {
      console.error('Erro ao deletar grupo:', error);
      return false;
    }
  }, []);

  // Funções para despesas
  const saveExpense = useCallback((expense: Expense) => {
    try {
      const expenses = getExpenses();
      const existingIndex = expenses.findIndex(e => e.id === expense.id);
      
      if (existingIndex >= 0) {
        expenses[existingIndex] = expense;
      } else {
        expenses.push(expense);
      }
      
      storage.set(STORAGE_KEYS.EXPENSES, JSON.stringify(expenses));
      return true;
    } catch (error) {
      console.error('Erro ao salvar despesa:', error);
      return false;
    }
  }, []);

  const getExpenses = useCallback((): Expense[] => {
    try {
      const data = storage.getString(STORAGE_KEYS.EXPENSES);
      if (data) {
        const expenses = JSON.parse(data);
        return expenses.map((expense: any) => ({
          ...expense,
          date: new Date(expense.date),
          createdAt: new Date(expense.createdAt),
        }));
      }
      return [];
    } catch (error) {
      console.error('Erro ao buscar despesas:', error);
      return [];
    }
  }, []);

  const deleteExpense = useCallback((expenseId: string) => {
    try {
      const expenses = getExpenses().filter(e => e.id !== expenseId);
      storage.set(STORAGE_KEYS.EXPENSES, JSON.stringify(expenses));
      return true;
    } catch (error) {
      console.error('Erro ao deletar despesa:', error);
      return false;
    }
  }, []);

  // Funções para participantes
  const saveParticipant = useCallback((participant: Participant) => {
    try {
      const participants = getParticipants();
      const existingIndex = participants.findIndex(p => p.id === participant.id);
      
      if (existingIndex >= 0) {
        participants[existingIndex] = participant;
      } else {
        participants.push(participant);
      }
      
      storage.set(STORAGE_KEYS.PARTICIPANTS, JSON.stringify(participants));
      return true;
    } catch (error) {
      console.error('Erro ao salvar participante:', error);
      return false;
    }
  }, []);

  const getParticipants = useCallback((): Participant[] => {
    try {
      const data = storage.getString(STORAGE_KEYS.PARTICIPANTS);
      if (data) {
        const participants = JSON.parse(data);
        return participants.map((participant: any) => ({
          ...participant,
          createdAt: new Date(participant.createdAt),
        }));
      }
      return [];
    } catch (error) {
      console.error('Erro ao buscar participantes:', error);
      return [];
    }
  }, []);

  const deleteParticipant = useCallback((participantId: string) => {
    try {
      const participants = getParticipants().filter(p => p.id !== participantId);
      storage.set(STORAGE_KEYS.PARTICIPANTS, JSON.stringify(participants));
      
      // Remover despesas relacionadas ao participante
      const expenses = getExpenses().filter(e => e.paidBy !== participantId);
      storage.set(STORAGE_KEYS.EXPENSES, JSON.stringify(expenses));
      
      return true;
    } catch (error) {
      console.error('Erro ao deletar participante:', error);
      return false;
    }
  }, []);

  // Limpar todos os dados (útil para testes)
  const clearAllData = useCallback(() => {
    try {
      storage.clearAll();
      return true;
    } catch (error) {
      console.error('Erro ao limpar dados:', error);
      return false;
    }
  }, []);

  return {
    isInitialized,
    // Grupos
    saveGroup,
    getGroups,
    deleteGroup,
    // Despesas
    saveExpense,
    getExpenses,
    deleteExpense,
    // Participantes
    saveParticipant,
    getParticipants,
    deleteParticipant,
    // Utilitários
    clearAllData,
  };
};
