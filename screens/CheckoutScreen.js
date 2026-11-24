import { useEffect, useState } from 'react'
import { View, Text, FlatList, Pressable, Alert, StyleSheet, useWindowDimensions } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import {
  collection,
  query,
  where,
  onSnapshot,
  addDoc,
  updateDoc,
  doc,
  serverTimestamp,
} from 'firebase/firestore'
import { database } from '../firebase'

const SMILEYS = [
  { value: 1, emoji: '😡' },
  { value: 2, emoji: '🙁' },
  { value: 3, emoji: '😐' },
  { value: 4, emoji: '🙂' },
  { value: 5, emoji: '😄' },
]

// "Anna Holm Jensen" bliver til "Anna J." (af hensyn til privatlivet i venteværelset)
function shortName(fullName) {
  const parts = fullName.trim().split(' ')
  if (parts.length === 1) return parts[0]
  return parts[0] + ' ' + parts[parts.length - 1][0] + '.'
}

export default function CheckoutScreen({ navigation }) {
  const [people, setPeople] = useState([]) // dem der er tjekket ind, men ikke ud
  const [selected, setSelected] = useState(null) // den der er valgt
  const [sending, setSending] = useState(false)
  const insets = useSafeAreaInsets()
  const { width } = useWindowDimensions()

  // Smileyerne fylder højst 80, men bliver mindre på smalle skærme, så alle 5 er der plads til
  const smileySize = Math.min(80, width / 8)

  useEffect(() => {
    const q = query(collection(database, 'checkins'), where('checkedOut', '==', false))
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
      list.sort((a, b) => a.name.localeCompare(b.name, 'da'))
      setPeople(list)
    })
    return unsubscribe
  }, [])

  async function sendRating(value) {
    setSending(true)
    try {
      // Vurderingen gemmes anonymt, uden navn
      await addDoc(collection(database, 'ratings'), {
        value,
        createdAt: serverTimestamp(),
      })
      // Kunden markeres som tjekket ud
      await updateDoc(doc(database, 'checkins', selected.id), { checkedOut: true })

      navigation.replace('Thanks', {
        name: selected.name.trim().split(' ')[0],
        message: 'Tak for besøget – på gensyn!',
      })
    } catch (error) {
      console.log('Fejl ved check-ud', error)
      Alert.alert('Noget gik galt', 'Prøv igen, eller sig det til receptionen.')
      setSending(false)
    }
  }

  // Skærm 2: vælg smiley
  if (selected) {
    return (
      <View style={styles.centered}>
        <Text style={styles.title}>Hvordan var dit besøg?</Text>
        <View style={styles.smileyRow}>
          {SMILEYS.map((s) => (
            <Pressable key={s.value} disabled={sending} onPress={() => sendRating(s.value)}>
              <Text style={{ fontSize: smileySize }}>{s.emoji}</Text>
            </Pressable>
          ))}
        </View>
        <Pressable onPress={() => setSelected(null)} disabled={sending}>
          <Text style={styles.back}>Tilbage</Text>
        </Pressable>
      </View>
    )
  }

  // Skærm 1: vælg dit navn
  return (
    <View style={[styles.container, { paddingTop: insets.top + 20 }]}>
      <Text style={styles.title}>Hvem er du?</Text>

      <FlatList
        data={people}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={<Text style={styles.empty}>Ingen er tjekket ind</Text>}
        renderItem={({ item }) => (
          <Pressable style={styles.person} onPress={() => setSelected(item)}>
            <Text style={styles.personText}>{shortName(item.name)}</Text>
          </Pressable>
        )}
      />

      <Pressable onPress={() => navigation.goBack()}>
        <Text style={styles.back}>Tilbage</Text>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#eef5f1', paddingHorizontal: 40, paddingBottom: 30 },
  centered: { flex: 1, backgroundColor: '#eef5f1', alignItems: 'center', justifyContent: 'center', gap: 40 },
  title: { fontSize: 36, fontWeight: '700', color: '#2c4a3e', textAlign: 'center', marginBottom: 20 },
  empty: { textAlign: 'center', fontSize: 22, color: '#6b8a7d', marginTop: 40 },
  person: { backgroundColor: 'white', borderRadius: 14, padding: 22, marginBottom: 12 },
  personText: { fontSize: 28 },
  smileyRow: { flexDirection: 'row', width: '100%', justifyContent: 'space-evenly' },
  back: { fontSize: 20, color: '#3b6e5a', textAlign: 'center', marginTop: 16 },
})