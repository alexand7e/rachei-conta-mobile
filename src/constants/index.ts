import { Colors } from 'react-native-paper';

export const APP_COLORS = {
  primary: '#2196F3',
  secondary: '#FF9800',
  success: '#4CAF50',
  error: '#F44336',
  warning: '#FFC107',
  info: '#00BCD4',
  background: '#F5F5F5',
  surface: '#FFFFFF',
  text: '#212121',
  textSecondary: '#757575',
  border: '#E0E0E0',
  divider: '#BDBDBD',
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const BORDER_RADIUS = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  round: 50,
};

export const FONT_SIZES = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 20,
  xxl: 24,
  title: 28,
  headline: 32,
};

export const STORAGE_KEYS = {
  GROUPS: 'rachei_a_conta_groups',
  EXPENSES: 'rachei_a_conta_expenses',
  PARTICIPANTS: 'rachei_a_conta_participants',
};

export const DEFAULT_GROUP_NAMES = [
  'Viagem em Família',
  'Churrasco dos Amigos',
  'Apartamento Compartilhado',
  'Festa de Aniversário',
  'Viagem de Trabalho',
  'Encontro de Colegas',
];

export const EXPENSE_CATEGORIES = [
  { id: 'food', name: 'Alimentação', icon: '🍽️' },
  { id: 'transport', name: 'Transporte', icon: '🚗' },
  { id: 'accommodation', name: 'Hospedagem', icon: '🏨' },
  { id: 'entertainment', name: 'Entretenimento', icon: '🎮' },
  { id: 'shopping', name: 'Compras', icon: '🛍️' },
  { id: 'other', name: 'Outros', icon: '📦' },
];
