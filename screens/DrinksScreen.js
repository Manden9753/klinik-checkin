import { useEffect, useState } from 'react'
import { View, Text, TextInput, FlatList, Pressable, Alert, StyleSheet } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { collection, addDoc, deleteDoc, doc, onSnapshot } from 'firebase/firestore'
import { database } from '../firebase'

export default function DrinksScreen({ navigation }) {
  const [drinks, setDrinks] = useState([])
  const [newDrink, setNewDrink] = useState('')
  const insets = useSafeAreaInsets()

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(database, 'drinks'), (snapshot) => {
      const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
      list.sort((a, b) => a.name.localeCompare(b.name, 'da'))
      setDrinks(list)
    })
    return unsubscribe
  }, [])

  async function addDrink() {
    const name = newDrink.trim()
    if (name.length === 0) return
    try {
      await addDoc(collection(database, 'drinks'), { name, clinicId: 'min-klinik' })
      setNewDrink('')
    } catch (error) {
      console.log('Fejl ved tilføjelse', error)
      Alert.alert('Noget gik galt', 'Prøv igen.')
    }
  }

  function confirmDelete(item) {
    Alert.alert('Fjern drikkevare', `Vil du fjerne "${item.name}"?`, [
      { text: 'Annuller', style: 'cancel' },
      { text: 'Fjern', style: 'destructive', onPress: () => deleteDoc(doc(database, 'drinks', item.id)) },
    ])
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top + 10 }]}>
      <View style={styles.header}>
        <Text style={styles.title}>Drikkevarer</Text>
        <Pressable onPress={() => navigation.goBack()}>
          <Text style={styles.back}>Tilbage</Text>
        </Pressable>
      </View>

      <View style={styles.addRow}>
        <TextInput
          style={styles.input}
          value={newDrink}
          onChangeText={setNewDrink}
          placeholder="Ny drikkevare, fx Kaffe"
          onSubmitEditing={addDrink}
        />
        <Pressable style={styles.addButton} onPress={addDrink}>
          <Text style={styles.addText}>Tilføj</Text>
        </Pressable>
      </View>

      <Text style={styles.hint}>"Ingen tak" vises altid, og du behøver ikke tilføje den.</Text>

      <FlatList
        data={drinks}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={<Text style={styles.empty}>Ingen drikkevarer endnu. Tilføj den første ovenfor.</Text>}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.name}>{item.name}</Text>
            <Pressable onPress={() => confirmDelete(item)}>
              <Text style={styles.remove}>Fjern</Text>
            </Pressable>
          </View>
        )}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#eef5f1', paddingHorizontal: 16 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  title: { fontSize: 28, fontWeight: '700', color: '#2c4a3e' },
  back: { fontSize: 16, color: '#3b6e5a' },
  addRow: { flexDirection: 'row', gap: 10 },
  input: { flex: 1, backgroundColor: 'white', borderRadius: 10, padding: 14, fontSize: 18 },
  addButton: { backgroundColor: '#3b6e5a', borderRadius: 10, paddingHorizontal: 20, justifyContent: 'center' },
  addText: { color: 'white', fontSize: 16, fontWeight: '600' },
  hint: { marginVertical: 12, color: '#6b8a7d' },
  empty: { textAlign: 'center', marginTop: 30, color: '#6b8a7d', fontSize: 16 },
  card: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'white', borderRadius: 12, padding: 16, marginBottom: 8 },
  name: { fontSize: 20 },
  remove: { color: '#b03a3a', fontSize: 16 },
})