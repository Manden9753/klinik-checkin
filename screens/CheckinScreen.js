import { useEffect, useState } from 'react'
import { View, Text, TextInput, Pressable, Alert, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native'
import { collection, addDoc, onSnapshot, serverTimestamp } from 'firebase/firestore'
import { database } from '../firebase'
import { NTFY_TOPIC } from '../config'

const NO_DRINK = 'Ingen tak'


function sendNotification(name, drink) {
  // Sendes uden await, så en fejl her aldrig forsinker eller ødelægger check-in
  fetch(`https://ntfy.sh/${NTFY_TOPIC}`, {
    method: 'POST',
    headers: { Title: 'Nyt check-in' },
    body: `${name} er ankommet - ${drink}`,
  }).catch((error) => console.log('Notifikation fejlede', error))
}

export default function CheckinScreen({ navigation }) {
  const [name, setName] = useState('')
  const [drink, setDrink] = useState(null)
  const [drinks, setDrinks] = useState([])
  const [sending, setSending] = useState(false)

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(database, 'drinks'), (snapshot) => {
      const names = snapshot.docs.map((d) => d.data().name)
      names.sort((a, b) => a.localeCompare(b, 'da'))
      setDrinks(names)
    })
    return unsubscribe
  }, [])

  const options = [...drinks, NO_DRINK]
  const canSubmit = name.trim().length > 0 && drink !== null && !sending

  async function checkIn() {
    setSending(true)
    try {
      await addDoc(collection(database, 'checkins'), {
        name: name.trim(),
        drink,
        status: 'venter',
        checkedOut: false,
        createdAt: serverTimestamp(),
        clinicId: 'min-klinik',
      })
      sendNotification(name.trim(), drink)
      navigation.replace('Thanks', { name: name.trim() })
    } catch (error) {
      console.log('Fejl ved check-in', error)
      Alert.alert('Noget gik galt', 'Prøv igen, eller sig det til receptionen.')
      setSending(false)
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Text style={styles.label}>Dit navn</Text>
      <TextInput
        style={styles.input}
        value={name}
        onChangeText={setName}
        placeholder="Skriv dit navn"
        autoCapitalize="words"
        autoCorrect={false}
      />

      <Text style={styles.label}>Vil du have en drikkevare?</Text>
      <View style={styles.drinks}>
        {options.map((d) => (
          <Pressable
            key={d}
            style={[styles.chip, drink === d && styles.chipSelected]}
            onPress={() => setDrink(d)}
          >
            <Text style={[styles.chipText, drink === d && styles.chipTextSelected]}>{d}</Text>
          </Pressable>
        ))}
      </View>

      <Pressable
        style={[styles.submit, !canSubmit && styles.submitDisabled]}
        onPress={checkIn}
        disabled={!canSubmit}
      >
        <Text style={styles.submitText}>{sending ? 'Sender...' : 'Tjek ind'}</Text>
      </Pressable>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 40, justifyContent: 'center', gap: 16, backgroundColor: '#eef5f1' },
  label: { fontSize: 24, fontWeight: '600', color: '#2c4a3e' },
  input: { backgroundColor: 'white', borderRadius: 12, padding: 18, fontSize: 24 },
  drinks: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  chip: { backgroundColor: 'white', borderRadius: 30, paddingVertical: 16, paddingHorizontal: 28, borderWidth: 2, borderColor: '#3b6e5a' },
  chipSelected: { backgroundColor: '#3b6e5a' },
  chipText: { fontSize: 22, color: '#3b6e5a' },
  chipTextSelected: { color: 'white' },
  submit: { backgroundColor: '#2c4a3e', borderRadius: 14, padding: 20, alignItems: 'center', marginTop: 12 },
  submitDisabled: { opacity: 0.4 },
  submitText: { color: 'white', fontSize: 26, fontWeight: '600' },
})