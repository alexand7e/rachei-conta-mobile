import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import {
  TextInput,
  Button,
  Card,
  Title,
  Text,
  Divider,
  SegmentedButtons,
  Chip,
} from 'react-native-paper';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../types';
import { useGroups } from '../hooks/useGroups';
import { useExpenses } from '../hooks/useExpenses';
import { APP_COLORS, SPACING, BORDER_RADIUS, EXPENSE_CATEGORIES } from '../constants';

type AddExpenseScreenNavigationProp = StackNavigationProp<RootStackParamList, 'AddExpense'>;
type AddExpenseScreenRouteProp = RouteProp<RootStackParamList, 'AddExpense'>;

const AddExpenseScreen = () => {
  const navigation = useNavigation<AddExpenseScreenNavigationProp>();
  const route = useRoute<AddExpenseScreenRouteProp>();
  const { groupId } = route.params;
  
  const { getGroupById } = useGroups();
  const { createExpense } = useExpenses();
  
  const group = getGroupById(groupId);
  
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [paidBy, setPaidBy] = useState('');
  const [category, setCategory] = useState('other');
  const [loading, setLoading] = useState(false);

  if (!group) {
    return (
      <View style={styles.errorContainer}>
        <Text>Grupo não encontrado</Text>
      </View>
    );
  }

  const handleCreateExpense = async () => {
    if (!description.trim()) {
      Alert.alert('Erro', 'Por favor, insira uma descrição para a despesa.');
      return;
    }

    if (!amount || parseFloat(amount) <= 0) {
      Alert.alert('Erro', 'Por favor, insira um valor válido para a despesa.');
      return;
    }

    if (!paidBy) {
      Alert.alert('Erro', 'Por favor, selecione quem pagou a despesa.');
      return;
    }

    setLoading(true);
    
    try {
      const newExpense = createExpense(
        description.trim(),
        parseFloat(amount),
        paidBy,
        groupId
      );
      
      if (newExpense) {
        Alert.alert(
          'Sucesso!',
          'Despesa adicionada com sucesso!',
          [
            {
              text: 'OK',
              onPress: () => navigation.goBack(),
            },
          ]
        );
      } else {
        Alert.alert('Erro', 'Não foi possível adicionar a despesa.');
      }
    } catch (error) {
      Alert.alert('Erro', 'Ocorreu um erro ao adicionar a despesa.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickAmount = (value: string) => {
    setAmount(value);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.title}>Adicionar Nova Despesa</Title>
          
          <Text style={styles.groupInfo}>
            Grupo: <Text style={styles.groupName}>{group.name}</Text>
          </Text>

          <Divider style={styles.divider} />

          {/* Descrição */}
          <TextInput
            label="Descrição da Despesa"
            value={description}
            onChangeText={setDescription}
            style={styles.input}
            mode="outlined"
            placeholder="Ex: Almoço no restaurante"
          />

          {/* Categoria */}
          <Text style={styles.inputLabel}>Categoria</Text>
          <View style={styles.categoriesContainer}>
            {EXPENSE_CATEGORIES.map((cat) => (
              <Chip
                key={cat.id}
                selected={category === cat.id}
                onPress={() => setCategory(cat.id)}
                style={styles.categoryChip}
                mode={category === cat.id ? 'flat' : 'outlined'}
              >
                {cat.icon} {cat.name}
              </Chip>
            ))}
          </View>

          {/* Valor */}
          <TextInput
            label="Valor (R$)"
            value={amount}
            onChangeText={setAmount}
            style={styles.input}
            mode="outlined"
            placeholder="0,00"
            keyboardType="numeric"
            left={<TextInput.Affix text="R$ " />}
          />

          {/* Valores Rápidos */}
          <Text style={styles.inputLabel}>Valores Rápidos</Text>
          <View style={styles.quickAmounts}>
            {['5,00', '10,00', '15,00', '20,00', '25,00', '50,00'].map((value) => (
              <Button
                key={value}
                mode="outlined"
                onPress={() => handleQuickAmount(value)}
                style={styles.quickAmountButton}
                textColor={APP_COLORS.primary}
                compact
              >
                R$ {value}
              </Button>
            ))}
          </View>

          {/* Quem Pagou */}
          <Text style={styles.inputLabel}>Quem Pagou?</Text>
          <SegmentedButtons
            value={paidBy}
            onValueChange={setPaidBy}
            buttons={group.participants.map((participant) => ({
              value: participant.id,
              label: participant.name,
              style: styles.segmentedButton,
            }))}
            style={styles.segmentedButtons}
          />

          <Divider style={styles.divider} />

          {/* Botão de Criação */}
          <Button
            mode="contained"
            onPress={handleCreateExpense}
            loading={loading}
            disabled={loading || !description.trim() || !amount || !paidBy}
            style={styles.createButton}
            buttonColor={APP_COLORS.primary}
            icon="plus"
          >
            Adicionar Despesa
          </Button>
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
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: APP_COLORS.background,
  },
  card: {
    borderRadius: BORDER_RADIUS.lg,
    elevation: 2,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: APP_COLORS.text,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  groupInfo: {
    fontSize: 16,
    color: APP_COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  groupName: {
    fontWeight: 'bold',
    color: APP_COLORS.primary,
  },
  divider: {
    marginVertical: SPACING.lg,
  },
  input: {
    marginBottom: SPACING.md,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: APP_COLORS.text,
    marginBottom: SPACING.sm,
  },
  categoriesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  categoryChip: {
    marginBottom: SPACING.xs,
  },
  quickAmounts: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  quickAmountButton: {
    flex: 1,
    minWidth: '30%',
  },
  segmentedButtons: {
    marginBottom: SPACING.md,
  },
  segmentedButton: {
    flex: 1,
  },
  createButton: {
    marginTop: SPACING.md,
  },
});

export default AddExpenseScreen;
