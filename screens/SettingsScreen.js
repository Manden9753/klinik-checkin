import { useEffect, useState } from 'react'
import { View, Text, Switch, Pressable, StyleSheet } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { doc, onSnapshot, setDoc } from 'firebase/firestore'
import { database } from '../firebase'

// Ét dokument med alle indstillinger: settings/clinic
const settingsRef = doc(database, 'settings', 'clinic')

export default function SettingsScreen({ navigation }) {
  const [checkoutEnabled, setCheckoutEnabled] = useState(false)
  const insets = useSafeAreaInsets()

  // Lyt på indstillingen, så kontakten altid viser det, der står i databasen
  useEffect(() => {
    const unsubscribe = onSnapshot(settingsRef, (snapshot) => {
      if (snapshot.exists()) {
        setCheckoutEnabled(snapshot.data().checkoutEnabled === true)
      } else {
        setCheckoutEnabled(false) // findes dokumentet ikke, er check-ud slået fra
      }
    })
    return unsubscribe
  }, [])

  async function toggleCheckout(value) {
    await setDoc(settingsRef, { checkoutEnabled: value }, { merge: true })
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top + 10 }]}>
      <Text style={styles.title}>Indstillinger</Text>

      <View style={styles.row}>
        <Text style={styles.label}>Check-ud med smileys</Text>
        <Switch value={checkoutEnabled} onValueChange={toggleCheckout} />
      </View>

      <Pressable style={styles.button} onPress={() => navigation.navigate('Drinks')}>
        <Text style={styles.buttonText}>Redigér drikkevarer</Text>
      </Pressable>

      <Pressable style={[styles.button, styles.buttonSecondary]} onPress={() => navigation.goBack()}>
        <Text style={[styles.buttonText, styles.buttonTextSecondary]}>Tilbage</Text>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#eef5f1', paddingHorizontal: 16 },
  title: { fontSize: 28, fontWeight: '700', color: '#2c4a3e', marginBottom: 20 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'white', borderRadius: 14, padding: 16, marginBottom: 16 },
  label: { fontSize: 18 },
  button: { backgroundColor: '#3b6e5a', paddingVertical: 14, borderRadius: 10, alignItems: 'center', marginBottom: 12 },
  buttonSecondary: { backgroundColor: 'transparent', borderWidth: 2, borderColor: '#3b6e5a' },
  buttonText: { color: 'white', fontSize: 16, fontWeight: '600' },
  buttonTextSecondary: { color: '#3b6e5a' },
})