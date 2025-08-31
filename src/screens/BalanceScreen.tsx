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
  Divider,
  Text,
  Chip,
  List,
  ProgressBar,
} from 'react-native-paper';
import { useRoute, RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../types';
import { useGroups } from '../hooks/useGroups';
import { useBalance } from '../hooks/useBalance';
import { APP_COLORS, SPACING, BORDER_RADIUS } from '../constants';
import { formatCurrency } from '../utils/calculator';

type BalanceScreenRouteProp = RouteProp<RootStackParamList, 'Balance'>;

const BalanceScreen = () => {
  const route = useRoute<BalanceScreenRouteProp>();
  const { groupId } = route.params;
  
  const { getGroupById } = useGroups();
  const balance = useBalance(groupId);
  
  const group = getGroupById(groupId);

  if (!group) {
    return (
      <View style={styles.errorContainer}>
        <Text>Grupo não encontrado</Text>
      </View>
    );
  }

  const handleMarkAsPaid = (from: string, to: string, amount: number) => {
    Alert.alert(
      'Marcar como Pago',
      `Confirmar que ${group.participants.find(p => p.id === from)?.name} pagou R$ ${formatCurrency(amount)} para ${group.participants.find(p => p.id === to)?.name}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Confirmar',
          onPress: () => {
            balance.markTransferAsPaid(from, to, amount);
            Alert.alert('Sucesso', 'Transferência marcada como paga!');
          },
        },
      ]
    );
  };

  const renderParticipantBalance = ({ item: [participantId, balanceAmount] }: { item: [string, number] }) => {
    const participant = group.participants.find(p => p.id === participantId);
    if (!participant) return null;

    const isCredit = balanceAmount > 0;
    const isDebt = balanceAmount < 0;
    const isBalanced = Math.abs(balanceAmount) < 0.01;

    return (
      <Card style={styles.participantCard} mode="outlined">
        <Card.Content>
          <View style={styles.participantHeader}>
            <Title style={styles.participantName}>{participant.name}</Title>
            <Chip
              mode="flat"
              style={[
                styles.balanceChip,
                isCredit && styles.creditChip,
                isDebt && styles.debtChip,
                isBalanced && styles.balancedChip,
              ]}
              textStyle={styles.balanceChipText}
            >
              {isBalanced ? '✓ Quitado' : formatCurrency(Math.abs(balanceAmount))}
            </Chip>
          </View>
          
          {!isBalanced && (
            <View style={styles.balanceDetails}>
              <Text style={styles.balanceLabel}>
                {isCredit ? 'Receberá:' : 'Deve:'}
              </Text>
              <Text
                style={[
                  styles.balanceAmount,
                  isCredit && styles.creditText,
                  isDebt && styles.debtText,
                ]}
              >
                {isCredit ? '+' : '-'} {formatCurrency(Math.abs(balanceAmount))}
              </Text>
            </View>
          )}
        </Card.Content>
      </Card>
    );
  };

  const renderTransfer = ({ item: transfer }: { item: any }) => {
    const fromParticipant = group.participants.find(p => p.id === transfer.from);
    const toParticipant = group.participants.find(p => p.id === transfer.to);

    return (
      <Card style={styles.transferCard} mode="outlined">
        <Card.Content>
          <View style={styles.transferHeader}>
            <View style={styles.transferInfo}>
              <Text style={styles.transferLabel}>Transferir</Text>
              <Text style={styles.transferAmount}>{formatCurrency(transfer.amount)}</Text>
            </View>
            <View style={styles.transferArrow}>
              <Text style={styles.arrowText}>→</Text>
            </View>
            <View style={styles.transferParticipants}>
              <Text style={styles.fromParticipant}>{fromParticipant?.name}</Text>
              <Text style={styles.toParticipant}>{toParticipant?.name}</Text>
            </View>
          </View>
          
          <Button
            mode="contained"
            onPress={() => handleMarkAsPaid(transfer.from, transfer.to, transfer.amount)}
            style={styles.markAsPaidButton}
            buttonColor={APP_COLORS.success}
            icon="check"
            compact
          >
            Marcar como Pago
          </Button>
        </Card.Content>
      </Card>
    );
  };

  if (balance.loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Calculando balanço...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* Resumo do Balanço */}
      <Card style={styles.summaryCard}>
        <Card.Content>
          <Title style={styles.summaryTitle}>Resumo do Balanço</Title>
          
          <View style={styles.summaryStats}>
            <View style={styles.summaryStat}>
              <Text style={styles.statLabel}>Total Gasto</Text>
              <Text style={styles.statValue}>{formatCurrency(balance.totalSpent)}</Text>
            </View>
            <View style={styles.summaryStat}>
              <Text style={styles.statLabel}>Média por Pessoa</Text>
              <Text style={styles.statValue}>{formatCurrency(balance.averagePerPerson)}</Text>
            </View>
          </View>

          <Divider style={styles.divider} />

          <View style={styles.balanceStatus}>
            <Text style={styles.statusLabel}>Status:</Text>
            <Chip
              mode="flat"
              style={[
                styles.statusChip,
                balance.isBalanced ? styles.balancedChip : styles.pendingChip,
              ]}
            >
              {balance.isBalanced ? '✓ Contas Quitadas' : '⚠️ Dívidas Pendentes'}
            </Chip>
          </View>

          {!balance.isBalanced && (
            <View style={styles.progressContainer}>
              <Text style={styles.progressLabel}>
                Progresso: {balance.transfers.length} transferência{balance.transfers.length !== 1 ? 's' : ''} pendente{balance.transfers.length !== 1 ? 's' : ''}
              </Text>
              <ProgressBar
                progress={0.3} // MVP: progresso fixo
                color={APP_COLORS.warning}
                style={styles.progressBar}
              />
            </View>
          )}
        </Card.Content>
      </Card>

      {/* Balanço Individual */}
      <Card style={styles.sectionCard}>
        <Card.Content>
          <Title style={styles.sectionTitle}>Balanço Individual</Title>
          <FlatList
            data={Object.entries(balance.participantBalances)}
            renderItem={renderParticipantBalance}
            keyExtractor={([participantId]) => participantId}
            scrollEnabled={false}
            showsVerticalScrollIndicator={false}
          />
        </Card.Content>
      </Card>

      {/* Transferências Necessárias */}
      {balance.transfers.length > 0 && (
        <Card style={styles.sectionCard}>
          <Card.Content>
            <Title style={styles.sectionTitle}>Transferências Necessárias</Title>
            <Text style={styles.sectionSubtitle}>
              Para quitar todas as dívidas, realize as seguintes transferências:
            </Text>
            
            <FlatList
              data={balance.transfers}
              renderItem={renderTransfer}
              keyExtractor={(item, index) => `${item.from}-${item.to}-${index}`}
              scrollEnabled={false}
              showsVerticalScrollIndicator={false}
            />
          </Card.Content>
        </Card>
      )}

      {/* Estado Equilibrado */}
      {balance.isBalanced && (
        <Card style={styles.balancedCard}>
          <Card.Content>
            <View style={styles.balancedContent}>
              <Text style={styles.balancedIcon}>🎉</Text>
              <Title style={styles.balancedTitle}>Parabéns!</Title>
              <Text style={styles.balancedSubtitle}>
                Todas as contas estão quitadas. O grupo está em equilíbrio!
              </Text>
            </View>
          </Card.Content>
        </Card>
      )}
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: APP_COLORS.background,
  },
  summaryCard: {
    marginBottom: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    elevation: 2,
  },
  summaryTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: APP_COLORS.text,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  summaryStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: SPACING.md,
  },
  summaryStat: {
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 12,
    color: APP_COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: APP_COLORS.primary,
  },
  divider: {
    marginVertical: SPACING.md,
  },
  balanceStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
  },
  statusLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: APP_COLORS.text,
  },
  statusChip: {
    backgroundColor: APP_COLORS.success,
  },
  pendingChip: {
    backgroundColor: APP_COLORS.warning,
  },
  balancedChip: {
    backgroundColor: APP_COLORS.success,
  },
  progressContainer: {
    marginTop: SPACING.md,
  },
  progressLabel: {
    fontSize: 14,
    color: APP_COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },
  progressBar: {
    height: 8,
    borderRadius: BORDER_RADIUS.sm,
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
    marginBottom: SPACING.sm,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: APP_COLORS.textSecondary,
    marginBottom: SPACING.md,
  },
  participantCard: {
    marginBottom: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
  },
  participantHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  participantName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: APP_COLORS.text,
    flex: 1,
  },
  balanceChip: {
    backgroundColor: APP_COLORS.success,
  },
  creditChip: {
    backgroundColor: APP_COLORS.success,
  },
  debtChip: {
    backgroundColor: APP_COLORS.error,
  },
  balanceChipText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  balanceDetails: {
    marginTop: SPACING.sm,
    alignItems: 'center',
  },
  balanceLabel: {
    fontSize: 12,
    color: APP_COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  balanceAmount: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  creditText: {
    color: APP_COLORS.success,
  },
  debtText: {
    color: APP_COLORS.error,
  },
  transferCard: {
    marginBottom: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
  },
  transferHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  transferInfo: {
    alignItems: 'center',
    flex: 1,
  },
  transferLabel: {
    fontSize: 12,
    color: APP_COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  transferAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: APP_COLORS.primary,
  },
  transferArrow: {
    marginHorizontal: SPACING.sm,
  },
  arrowText: {
    fontSize: 24,
    color: APP_COLORS.textSecondary,
  },
  transferParticipants: {
    alignItems: 'center',
    flex: 1,
  },
  fromParticipant: {
    fontSize: 12,
    color: APP_COLORS.error,
    marginBottom: SPACING.xs,
  },
  toParticipant: {
    fontSize: 12,
    color: APP_COLORS.success,
  },
  markAsPaidButton: {
    marginTop: SPACING.sm,
  },
  balancedCard: {
    marginBottom: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    elevation: 2,
    backgroundColor: APP_COLORS.success,
  },
  balancedContent: {
    alignItems: 'center',
    paddingVertical: SPACING.lg,
  },
  balancedIcon: {
    fontSize: 48,
    marginBottom: SPACING.sm,
  },
  balancedTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: SPACING.sm,
  },
  balancedSubtitle: {
    fontSize: 16,
    color: '#fff',
    textAlign: 'center',
    opacity: 0.9,
  },
});

export default BalanceScreen;
