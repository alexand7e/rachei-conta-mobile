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
  IconButton,
  Divider,
} from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../types';
import { useGroups } from '../hooks/useGroups';
import { APP_COLORS, SPACING, BORDER_RADIUS, DEFAULT_GROUP_NAMES } from '../constants';

type CreateGroupScreenNavigationProp = StackNavigationProp<RootStackParamList, 'CreateGroup'>;

const CreateGroupScreen = () => {
  const navigation = useNavigation<CreateGroupScreenNavigationProp>();
  const { createGroup } = useGroups();
  
  const [groupName, setGroupName] = useState('');
  const [participants, setParticipants] = useState<string[]>(['']);
  const [loading, setLoading] = useState(false);

  const addParticipant = () => {
    setParticipants([...participants, '']);
  };

  const removeParticipant = (index: number) => {
    if (participants.length > 1) {
      const newParticipants = participants.filter((_, i) => i !== index);
      setParticipants(newParticipants);
    }
  };

  const updateParticipant = (index: number, value: string) => {
    const newParticipants = [...participants];
    newParticipants[index] = value;
    setParticipants(newParticipants);
  };

  const handleCreateGroup = async () => {
    if (!groupName.trim()) {
      Alert.alert('Erro', 'Por favor, insira um nome para o grupo.');
      return;
    }

    const validParticipants = participants
      .map(p => p.trim())
      .filter(p => p.length > 0);

    if (validParticipants.length < 2) {
      Alert.alert('Erro', 'O grupo deve ter pelo menos 2 participantes.');
      return;
    }

    setLoading(true);
    
    try {
      const newGroup = createGroup(groupName.trim(), validParticipants);
      
      if (newGroup) {
        Alert.alert(
          'Sucesso!',
          'Grupo criado com sucesso!',
          [
            {
              text: 'OK',
              onPress: () => navigation.goBack(),
            },
          ]
        );
      } else {
        Alert.alert('Erro', 'Não foi possível criar o grupo.');
      }
    } catch (error) {
      Alert.alert('Erro', 'Ocorreu um erro ao criar o grupo.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickGroup = (name: string) => {
    setGroupName(name);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.title}>Criar Novo Grupo</Title>
          
          <TextInput
            label="Nome do Grupo"
            value={groupName}
            onChangeText={setGroupName}
            style={styles.input}
            mode="outlined"
            placeholder="Ex: Viagem em Família"
          />

          <Divider style={styles.divider} />

          <Title style={styles.sectionTitle}>Sugestões Rápidas</Title>
          <View style={styles.quickGroups}>
            {DEFAULT_GROUP_NAMES.slice(0, 3).map((name, index) => (
              <Button
                key={index}
                mode="outlined"
                onPress={() => handleQuickGroup(name)}
                style={styles.quickGroupButton}
                textColor={APP_COLORS.primary}
              >
                {name}
              </Button>
            ))}
          </View>

          <Divider style={styles.divider} />

          <Title style={styles.sectionTitle}>Participantes</Title>
          <Text style={styles.sectionSubtitle}>
            Adicione pelo menos 2 participantes ao grupo
          </Text>

          {participants.map((participant, index) => (
            <View key={index} style={styles.participantRow}>
              <TextInput
                label={`Participante ${index + 1}`}
                value={participant}
                onChangeText={(value) => updateParticipant(index, value)}
                style={styles.participantInput}
                mode="outlined"
                placeholder="Nome do participante"
              />
              {participants.length > 1 && (
                <IconButton
                  icon="delete"
                  size={20}
                  onPress={() => removeParticipant(index)}
                  iconColor={APP_COLORS.error}
                  style={styles.removeButton}
                />
              )}
            </View>
          ))}

          <Button
            mode="outlined"
            onPress={addParticipant}
            style={styles.addButton}
            icon="plus"
            textColor={APP_COLORS.primary}
          >
            Adicionar Participante
          </Button>

          <Divider style={styles.divider} />

          <Button
            mode="contained"
            onPress={handleCreateGroup}
            loading={loading}
            disabled={loading || !groupName.trim() || participants.filter(p => p.trim()).length < 2}
            style={styles.createButton}
            buttonColor={APP_COLORS.primary}
          >
            Criar Grupo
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
  card: {
    borderRadius: BORDER_RADIUS.lg,
    elevation: 2,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: APP_COLORS.text,
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },
  input: {
    marginBottom: SPACING.md,
  },
  divider: {
    marginVertical: SPACING.lg,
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
  quickGroups: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  quickGroupButton: {
    flex: 1,
    minWidth: '30%',
  },
  participantRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  participantInput: {
    flex: 1,
    marginRight: SPACING.sm,
  },
  removeButton: {
    margin: 0,
  },
  addButton: {
    marginBottom: SPACING.md,
  },
  createButton: {
    marginTop: SPACING.md,
  },
});

export default CreateGroupScreen;
