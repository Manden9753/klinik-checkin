import { View, Text, Pressable, StyleSheet } from 'react-native'

export default function ModeScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Vælg tilstand</Text>
      <Pressable style={styles.button} onPress={() => navigation.navigate('Welcome')}>
        <Text style={styles.buttonText}>Reception</Text>
      </Pressable>
      <Pressable style={styles.button} onPress={() => navigation.navigate('Dashboard')}>
        <Text style={styles.buttonText}>Dashboard</Text>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 20, padding: 24 },
  title: { fontSize: 28, fontWeight: '600', marginBottom: 20 },
  button: { backgroundColor: '#3b6e5a', paddingVertical: 20, paddingHorizontal: 32, borderRadius: 14 },
  buttonText: { color: 'white', fontSize: 20 },
})