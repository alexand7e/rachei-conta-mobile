import React from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  FlatList,
  Alert,
} from 'react-native';
import {
  Card,
  Title,
  Paragraph,
  Button,
  IconButton,
  Divider,
  Text,
  Chip,
  List,
} from 'react-native-paper';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../types';
import { useGroups } from '../hooks/useGroups';
import { useExpenses } from '../hooks/useExpenses';
import { APP_COLORS, SPACING, BORDER_RADIUS } from '../constants';
import { formatCurrency, formatDate } from '../utils/calculator';

type GroupDetailsScreenNavigationProp = StackNavigationProp<RootStackParamList, 'GroupDetails'>;
type GroupDetailsScreenRouteProp = RouteProp<RootStackParamList, 'GroupDetails'>;

const GroupDetailsScreen = () => {
  const navigation = useNavigation<GroupDetailsScreenNavigationProp>();
  const route = useRoute<GroupDetailsScreenRouteProp>();
  const { groupId } = route.params;
  
  const { getGroupById } = useGroups();
  const { getExpensesByGroup, removeExpense } = useExpenses();
  
  const group = getGroupById(groupId);
  const expenses = getExpensesByGroup(groupId);

  if (!group) {
    return (
      <View style={styles.errorContainer}>
        <Text>Grupo não encontrado</Text>
      </View>
    );
  }

  const handleAddExpense = () => {
    navigation.navigate('AddExpense', { groupId });
  };

  const handleViewBalance = () => {
    navigation.navigate('Balance', { groupId });
  };

  const handleDeleteExpense = (expenseId: string, description: string) => {
    Alert.alert(
      'Excluir Despesa',
      `Tem certeza que deseja excluir "${description}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: () => {
            if (removeExpense(expenseId)) {
              // Despesa removida com sucesso
            } else {
              Alert.alert('Erro', 'Não foi possível excluir a despesa.');
            }
          },
        },
      ]
    );
  };

  const renderParticipant = ({ item: participant }: { item: any }) => (
    <List.Item
      title={participant.name}
      left={(props) => <List.Icon {...props} icon="account" />}
      style={styles.participantItem}
    />
  );

  const renderExpense = ({ item: expense }: { item: any }) => (
    <Card style={styles.expenseCard} mode="outlined">
      <Card.Content>
        <View style={styles.expenseHeader}>
          <View style={styles.expenseInfo}>
            <Title style={styles.expenseTitle}>{expense.description}</Title>
            <Paragraph style={styles.expenseAmount}>
              {formatCurrency(expense.amount)}
            </Paragraph>
            <Text style={styles.expenseDate}>
              {formatDate(expense.date)}
            </Text>
          </View>
          <IconButton
            icon="delete"
            size={20}
            onPress={() => handleDeleteExpense(expense.id, expense.description)}
            iconColor={APP_COLORS.error}
          />
        </View>
        <View style={styles.expenseFooter}>
          <Chip icon="account" mode="outlined">
            Pago por: {group.participants.find(p => p.id === expense.paidBy)?.name || 'Desconhecido'}
          </Chip>
        </View>
      </Card.Content>
    </Card>
  );

  const renderEmptyExpenses = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyStateTitle}>Nenhuma despesa registrada</Text>
      <Text style={styles.emptyStateSubtitle}>
        Adicione a primeira despesa para começar a dividir as contas!
      </Text>
    </View>
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* Informações do Grupo */}
      <Card style={styles.groupCard}>
        <Card.Content>
          <Title style={styles.groupTitle}>{group.name}</Title>
          <Paragraph style={styles.groupInfo}>
            Criado em {formatDate(group.createdAt)}
          </Paragraph>
          <Divider style={styles.divider} />
          
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{group.participants.length}</Text>
              <Text style={styles.statLabel}>Participantes</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{expenses.length}</Text>
              <Text style={styles.statLabel}>Despesas</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>
                {formatCurrency(expenses.reduce((total, exp) => total + exp.amount, 0))}
              </Text>
              <Text style={styles.statLabel}>Total Gasto</Text>
            </View>
          </View>
        </Card.Content>
      </Card>

      {/* Ações Rápidas */}
      <Card style={styles.actionsCard}>
        <Card.Content>
          <Title style={styles.sectionTitle}>Ações Rápidas</Title>
          <View style={styles.actionButtons}>
            <Button
              mode="contained"
              onPress={handleAddExpense}
              style={styles.actionButton}
              buttonColor={APP_COLORS.primary}
              icon="plus"
            >
              Adicionar Despesa
            </Button>
            <Button
              mode="outlined"
              onPress={handleViewBalance}
              style={styles.actionButton}
              textColor={APP_COLORS.secondary}
              icon="calculator"
            >
              Ver Balanço
            </Button>
          </View>
        </Card.Content>
      </Card>

      {/* Lista de Participantes */}
      <Card style={styles.sectionCard}>
        <Card.Content>
          <Title style={styles.sectionTitle}>Participantes</Title>
          <FlatList
            data={group.participants}
            renderItem={renderParticipant}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            showsVerticalScrollIndicator={false}
          />
        </Card.Content>
      </Card>

      {/* Lista de Despesas */}
      <Card style={styles.sectionCard}>
        <Card.Content>
          <Title style={styles.sectionTitle}>Despesas</Title>
          {expenses.length > 0 ? (
            <FlatList
              data={expenses}
              renderItem={renderExpense}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
              showsVerticalScrollIndicator={false}
            />
          ) : (
            renderEmptyExpenses()
          )}
        </Card.Content>
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: APP_COLORS.background,
  },
  contentContainer: {
    padding: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: APP_COLORS.background,
  },
  groupCard: {
    marginBottom: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    elevation: 2,
  },
  groupTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: APP_COLORS.text,
    marginBottom: SPACING.sm,
  },
  groupInfo: {
    color: APP_COLORS.textSecondary,
    marginBottom: SPACING.md,
  },
  divider: {
    marginVertical: SPACING.md,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: APP_COLORS.primary,
  },
  statLabel: {
    fontSize: 12,
    color: APP_COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  actionsCard: {
    marginBottom: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    elevation: 2,
  },
  sectionCard: {
    marginBottom: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: APP_COLORS.text,
    marginBottom: SPACING.md,
  },
  actionButtons: {
    gap: SPACING.sm,
  },
  actionButton: {
    marginVertical: SPACING.xs,
  },
  participantItem: {
    paddingVertical: SPACING.xs,
  },
  expenseCard: {
    marginBottom: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
  },
  expenseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  expenseInfo: {
    flex: 1,
  },
  expenseTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: APP_COLORS.text,
    marginBottom: SPACING.xs,
  },
  expenseAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: APP_COLORS.primary,
    marginBottom: SPACING.xs,
  },
  expenseDate: {
    fontSize: 12,
    color: APP_COLORS.textSecondary,
  },
  expenseFooter: {
    marginTop: SPACING.sm,
  },
  emptyState: {
    paddingVertical: SPACING.xl,
    alignItems: 'center',
  },
  emptyStateTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: APP_COLORS.text,
    marginBottom: SPACING.sm,
  },
  emptyStateSubtitle: {
    fontSize: 14,
    color: APP_COLORS.textSecondary,
    textAlign: 'center',
  },
});

export default GroupDetailsScreen;
