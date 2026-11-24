import { useEffect, useState } from 'react'
import { View, Pressable, Text, StyleSheet } from 'react-native'
import { doc, onSnapshot } from 'firebase/firestore'
import { database } from '../firebase'

export default function WelcomeScreen({ navigation }) {
  const [checkoutEnabled, setCheckoutEnabled] = useState(false)

  useEffect(() => {
    const unsubscribe = onSnapshot(doc(database, 'settings', 'clinic'), (snapshot) => {
      setCheckoutEnabled(snapshot.exists() && snapshot.data().checkoutEnabled === true)
    })
    return unsubscribe
  }, [])

  return (
    <View style={styles.container}>
      <Text style={styles.title} onLongPress={() => navigation.navigate('Mode')}>
        Velkommen!
      </Text>

      <View style={styles.buttons}>
        <Pressable
          style={[styles.button, styles.checkinButton]}
          onPress={() => navigation.navigate('Checkin')}
        >
          <Text style={styles.emoji}>👋</Text>
          <Text style={styles.buttonTitle}>Tjek ind</Text>
          <Text style={styles.buttonSub}>Jeg er lige ankommet</Text>
        </Pressable>

        {checkoutEnabled && (
          <Pressable
            style={[styles.button, styles.checkoutButton]}
            onPress={() => navigation.navigate('Checkout')}
          >
            <Text style={styles.emoji}>🚪</Text>
            <Text style={styles.buttonTitle}>Tjek ud</Text>
            <Text style={styles.buttonSub}>Jeg skal til at gå</Text>
          </Pressable>
        )}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#eef5f1', padding: 24 },
  title: { fontSize: 56, fontWeight: '700', color: '#2c4a3e', marginBottom: 50 },
  buttons: { flexDirection: 'row', gap: 24, width: '100%', justifyContent: 'center' },
  button: { flex: 1, maxWidth: 340, alignItems: 'center', paddingVertical: 40, paddingHorizontal: 12, borderRadius: 20 },
  checkinButton: { backgroundColor: '#3b6e5a' },
  checkoutButton: { backgroundColor: '#c8742e' },
  emoji: { fontSize: 56 },
  buttonTitle: { fontSize: 32, fontWeight: '700', color: 'white', marginTop: 12 },
  buttonSub: { fontSize: 18, color: 'white', marginTop: 6, textAlign: 'center' },
})