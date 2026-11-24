import { useEffect } from 'react'
import { View, Text, StyleSheet } from 'react-native'

export default function ThanksScreen({ navigation, route }) {
  const { name, message } = route.params

  useEffect(() => {
    const timer = setTimeout(() => {
      navigation.reset({ index: 0, routes: [{ name: 'Welcome' }] })
    }, 4000)
    return () => clearTimeout(timer)
  }, [])

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Tak, {name}!</Text>
      <Text style={styles.subtitle}>{message ?? 'Du bliver hentet om lidt.'}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#eef5f1' },
  title: { fontSize: 52, fontWeight: '700', color: '#2c4a3e' },
  subtitle: { fontSize: 28, marginTop: 16, color: '#3b6e5a' },
})