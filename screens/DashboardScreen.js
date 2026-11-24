import { useEffect, useRef, useState } from 'react'
import { View, Text, FlatList, Pressable, Vibration, StyleSheet } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { collection, query, where, onSnapshot, doc, updateDoc } from 'firebase/firestore'
import { database } from '../firebase'

export default function DashboardScreen({ navigation }) {
  const [checkins, setCheckins] = useState([])
  const [banner, setBanner] = useState(null)
  const firstLoad = useRef(true)
  const bannerTimer = useRef(null)
  const insets = useSafeAreaInsets()

  function showBanner(text) {
    Vibration.vibrate()
    setBanner(text)
    clearTimeout(bannerTimer.current)
    bannerTimer.current = setTimeout(() => setBanner(null), 6000)
  }

  useEffect(() => {
    const q = query(collection(database, 'checkins'), where('status', '==', 'venter'))

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
      // Ældste først
      list.sort((a, b) => (a.createdAt?.toMillis() ?? Date.now()) - (b.createdAt?.toMillis() ?? Date.now()))
      setCheckins(list)

      // Første gang vi henter data er det ikke "nye" check-ins
      if (!firstLoad.current) {
        snapshot.docChanges().forEach((change) => {
          if (change.type === 'added') {
            const data = change.doc.data()
            showBanner(`${data.name} er ankommet – ${data.drink}`)
          }
        })
      }
      firstLoad.current = false
    })

    return () => {
      unsubscribe()
      clearTimeout(bannerTimer.current)
    }
  }, [])

  async function markPickedUp(id) {
    await updateDoc(doc(database, 'checkins', id), { status: 'hentet' })
  }

  function formatTime(timestamp) {
    if (!timestamp) return ''
    return timestamp.toDate().toLocaleTimeString('da-DK', { hour: '2-digit', minute: '2-digit' })
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top + 10 }]}>
      <Text style={styles.title}>Ventende kunder</Text>

      <View style={styles.menu}>
        <Pressable style={styles.menuButton} onPress={() => navigation.navigate('Settings')}>
          <Text style={styles.menuText}>Indstillinger</Text>
        </Pressable>
        <Pressable
          style={[styles.menuButton, styles.menuButtonSecondary]}
          onPress={() => navigation.navigate('Mode')}
        >
          <Text style={[styles.menuText, styles.menuTextSecondary]}>Skift tilstand</Text>
        </Pressable>
      </View>

      {banner && (
        <View style={styles.banner}>
          <Text style={styles.bannerText}>{banner}</Text>
        </View>
      )}

      <FlatList
        data={checkins}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={<Text style={styles.empty}>Ingen venter lige nu</Text>}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.detail}>
                {item.drink} · {formatTime(item.createdAt)}
              </Text>
            </View>
            <Pressable style={styles.doneButton} onPress={() => markPickedUp(item.id)}>
              <Text style={styles.doneText}>Hentet</Text>
            </Pressable>
          </View>
        )}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#eef5f1', paddingHorizontal: 16 },
  title: { fontSize: 28, fontWeight: '700', color: '#2c4a3e', marginBottom: 12 },
  menu: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  menuButton: { flex: 1, backgroundColor: '#3b6e5a', paddingVertical: 14, borderRadius: 10, alignItems: 'center' },
  menuButtonSecondary: { backgroundColor: 'transparent', borderWidth: 2, borderColor: '#3b6e5a' },
  menuText: { color: 'white', fontSize: 16, fontWeight: '600' },
  menuTextSecondary: { color: '#3b6e5a' },
  banner: { backgroundColor: '#2c4a3e', padding: 16, borderRadius: 12, marginBottom: 12 },
  bannerText: { color: 'white', fontSize: 20, fontWeight: '600' },
  empty: { textAlign: 'center', marginTop: 40, fontSize: 18, color: '#6b8a7d' },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'white', borderRadius: 14, padding: 16, marginBottom: 10 },
  name: { fontSize: 22, fontWeight: '600' },
  detail: { fontSize: 16, color: '#555', marginTop: 4 },
  doneButton: { backgroundColor: '#3b6e5a', paddingVertical: 12, paddingHorizontal: 20, borderRadius: 10 },
  doneText: { color: 'white', fontSize: 16, fontWeight: '600' },
})