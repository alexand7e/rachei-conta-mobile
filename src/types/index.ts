export interface Participant {
  id: string;
  name: string;
  groupId: string;
  createdAt: Date;
}

export interface Group {
  id: string;
  name: string;
  participants: Participant[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Expense {
  id: string;
  description: string;
  amount: number;
  paidBy: string; // participant ID
  groupId: string;
  date: Date;
  splitType: 'equal' | 'custom'; // MVP: apenas 'equal'
  createdAt: Date;
}

export interface Balance {
  from: string; // participant ID
  to: string; // participant ID
  amount: number;
}

export interface GroupBalance {
  groupId: string;
  totalSpent: number;
  averagePerPerson: number;
  participantBalances: {
    [participantId: string]: number; // positive = credit, negative = debt
  };
  transfers: Balance[];
}

export type RootStackParamList = {
  Home: undefined;
  GroupDetails: { groupId: string };
  CreateGroup: undefined;
  AddExpense: { groupId: string };
  Balance: { groupId: string };
};
