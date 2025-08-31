import React from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  Alert,
} from 'react-native';
import {
  FAB,
  Card,
  Title,
  Paragraph,
  Button,
  IconButton,
  Divider,
  Text,
} from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../types';
import { useGroups } from '../hooks/useGroups';
import { APP_COLORS, SPACING, BORDER_RADIUS } from '../constants';
import { formatCurrency } from '../utils/calculator';

type HomeScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Home'>;

const HomeScreen = () => {
  const navigation = useNavigation<HomeScreenNavigationProp>();
  const { groups, loading, removeGroup } = useGroups();

  const handleCreateGroup = () => {
    navigation.navigate('CreateGroup');
  };

  const handleGroupPress = (groupId: string) => {
    navigation.navigate('GroupDetails', { groupId });
  };

  const handleAddExpense = (groupId: string) => {
    navigation.navigate('AddExpense', { groupId });
  };

  const handleViewBalance = (groupId: string) => {
    navigation.navigate('Balance', { groupId });
  };

  const handleDeleteGroup = (groupId: string, groupName: string) => {
    Alert.alert(
      'Excluir Grupo',
      `Tem certeza que deseja excluir o grupo "${groupName}"? Esta ação não pode ser desfeita.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: () => {
            if (removeGroup(groupId)) {
              // Grupo removido com sucesso
            } else {
              Alert.alert('Erro', 'Não foi possível excluir o grupo.');
            }
          },
        },
      ]
    );
  };

  const renderGroupCard = ({ item: group }: { item: any }) => (
    <Card style={styles.groupCard} mode="outlined">
      <Card.Content>
        <View style={styles.cardHeader}>
          <Title style={styles.groupTitle}>{group.name}</Title>
          <IconButton
            icon="delete"
            size={20}
            onPress={() => handleDeleteGroup(group.id, group.name)}
            iconColor={APP_COLORS.error}
          />
        </View>
        
        <Paragraph style={styles.participantsText}>
          {group.participants.length} participante{group.participants.length !== 1 ? 's' : ''}
        </Paragraph>
        
        <Divider style={styles.divider} />
        
        <View style={styles.cardActions}>
          <Button
            mode="contained"
            onPress={() => handleGroupPress(group.id)}
            style={styles.actionButton}
            buttonColor={APP_COLORS.primary}
          >
            Ver Detalhes
          </Button>
          
          <Button
            mode="outlined"
            onPress={() => handleAddExpense(group.id)}
            style={styles.actionButton}
            textColor={APP_COLORS.primary}
          >
            Adicionar Despesa
          </Button>
          
          <Button
            mode="outlined"
            onPress={() => handleViewBalance(group.id)}
            style={styles.actionButton}
            textColor={APP_COLORS.secondary}
          >
            Ver Balanço
          </Button>
        </View>
      </Card.Content>
    </Card>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyStateTitle}>Nenhum grupo criado</Text>
      <Text style={styles.emptyStateSubtitle}>
        Crie seu primeiro grupo para começar a dividir despesas!
      </Text>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Carregando grupos...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={groups}
        renderItem={renderGroupCard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={renderEmptyState}
        showsVerticalScrollIndicator={false}
      />
      
      <FAB
        icon="plus"
        style={styles.fab}
        onPress={handleCreateGroup}
        label="Novo Grupo"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: APP_COLORS.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: APP_COLORS.background,
  },
  listContainer: {
    padding: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
  groupCard: {
    marginBottom: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  groupTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: 'bold',
    color: APP_COLORS.text,
  },
  participantsText: {
    color: APP_COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  divider: {
    marginVertical: SPACING.md,
  },
  cardActions: {
    gap: SPACING.sm,
  },
  actionButton: {
    marginVertical: SPACING.xs,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: SPACING.xxl,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: APP_COLORS.text,
    marginBottom: SPACING.sm,
  },
  emptyStateSubtitle: {
    fontSize: 16,
    color: APP_COLORS.textSecondary,
    textAlign: 'center',
    paddingHorizontal: SPACING.lg,
  },
  fab: {
    position: 'absolute',
    margin: SPACING.md,
    right: 0,
    bottom: 0,
    backgroundColor: APP_COLORS.primary,
  },
});

export default HomeScreen;
