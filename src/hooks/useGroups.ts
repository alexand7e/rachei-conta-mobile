import { useState, useEffect, useCallback } from 'react';
import { Group, Participant } from '../types';
import { useStorage } from './useStorage';
import { generateId } from '../utils/calculator';

export const useGroups = () => {
  const { saveGroup, getGroups, deleteGroup, saveParticipant, getParticipants } = useStorage();
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);

  // Carregar grupos ao inicializar
  useEffect(() => {
    loadGroups();
  }, []);

  const loadGroups = useCallback(() => {
    setLoading(true);
    try {
      const allGroups = getGroups();
      setGroups(allGroups);
    } catch (error) {
      console.error('Erro ao carregar grupos:', error);
    } finally {
      setLoading(false);
    }
  }, [getGroups]);

  const createGroup = useCallback((name: string, participantNames: string[]): Group | null => {
    try {
      const groupId = generateId();
      const now = new Date();
      
      // Criar participantes
      const participants: Participant[] = participantNames.map(name => ({
        id: generateId(),
        name: name.trim(),
        groupId,
        createdAt: now,
      }));

      // Salvar participantes
      participants.forEach(participant => {
        saveParticipant(participant);
      });

      // Criar grupo
      const newGroup: Group = {
        id: groupId,
        name: name.trim(),
        participants,
        createdAt: now,
        updatedAt: now,
      };

      if (saveGroup(newGroup)) {
        setGroups(prev => [...prev, newGroup]);
        return newGroup;
      }
      
      return null;
    } catch (error) {
      console.error('Erro ao criar grupo:', error);
      return null;
    }
  }, [saveGroup, saveParticipant]);

  const updateGroup = useCallback((groupId: string, updates: Partial<Group>): boolean => {
    try {
      const updatedGroups = groups.map(group => {
        if (group.id === groupId) {
          return {
            ...group,
            ...updates,
            updatedAt: new Date(),
          };
        }
        return group;
      });

      const updatedGroup = updatedGroups.find(g => g.id === groupId);
      if (updatedGroup && saveGroup(updatedGroup)) {
        setGroups(updatedGroups);
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('Erro ao atualizar grupo:', error);
      return false;
    }
  }, [groups, saveGroup]);

  const removeGroup = useCallback((groupId: string): boolean => {
    try {
      if (deleteGroup(groupId)) {
        setGroups(prev => prev.filter(g => g.id !== groupId));
        return true;
      }
      return false;
    } catch (error) {
      console.error('Erro ao remover grupo:', error);
      return false;
    }
  }, [deleteGroup]);

  const addParticipantToGroup = useCallback((groupId: string, participantName: string): boolean => {
    try {
      const group = groups.find(g => g.id === groupId);
      if (!group) return false;

      const newParticipant: Participant = {
        id: generateId(),
        name: participantName.trim(),
        groupId,
        createdAt: new Date(),
      };

      if (saveParticipant(newParticipant)) {
        const updatedGroup: Group = {
          ...group,
          participants: [...group.participants, newParticipant],
          updatedAt: new Date(),
        };

        if (saveGroup(updatedGroup)) {
          setGroups(prev => prev.map(g => 
            g.id === groupId ? updatedGroup : g
          ));
          return true;
        }
      }
      
      return false;
    } catch (error) {
      console.error('Erro ao adicionar participante:', error);
      return false;
    }
  }, [groups, saveGroup, saveParticipant]);

  const removeParticipantFromGroup = useCallback((groupId: string, participantId: string): boolean => {
    try {
      const group = groups.find(g => g.id === groupId);
      if (!group) return false;

      const updatedGroup: Group = {
        ...group,
        participants: group.participants.filter(p => p.id !== participantId),
        updatedAt: new Date(),
      };

      if (saveGroup(updatedGroup)) {
        setGroups(prev => prev.map(g => 
          g.id === groupId ? updatedGroup : g
        ));
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('Erro ao remover participante:', error);
      return false;
    }
  }, [groups, saveGroup]);

  const getGroupById = useCallback((groupId: string): Group | undefined => {
    return groups.find(g => g.id === groupId);
  }, [groups]);

  return {
    groups,
    loading,
    loadGroups,
    createGroup,
    updateGroup,
    removeGroup,
    addParticipantToGroup,
    removeParticipantFromGroup,
    getGroupById,
  };
};
