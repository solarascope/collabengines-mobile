import { StatusBar } from "expo-status-bar";
import { Pressable, SafeAreaView, StyleSheet, Text, View } from "react-native";

const actions = [
  ["Review", "See the evidence, authority boundary and open gaps."],
  ["Approve", "Record a human approval before a consequential action."],
  ["Capture", "Add evidence while work is happening."],
  ["Escalate", "Route an uncertain decision to the accountable person."],
];

export default function App() {
  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />
      <View style={styles.container}>
        <Text style={styles.eyebrow}>COLLABENGINES MOBILE</Text>
        <Text style={styles.title}>Keep the decision close to the people responsible for the outcome.</Text>
        <Text style={styles.body}>
          A companion surface for reviewing decision-built AI employees and agents,
          approving bounded actions, capturing evidence and escalating uncertainty.
        </Text>
        <View style={styles.list}>
          {actions.map(([title, description]) => (
            <View key={title} style={styles.card}>
              <Text style={styles.cardTitle}>{title}</Text>
              <Text style={styles.cardBody}>{description}</Text>
            </View>
          ))}
        </View>
        <Pressable style={styles.button}>
          <Text style={styles.buttonText}>Connect a workspace</Text>
        </Pressable>
        <Text style={styles.note}>Prototype surface — authentication, API connectivity, push notifications and release approval are not yet enabled.</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#f7f5f0" },
  container: { flex: 1, padding: 24, justifyContent: "center" },
  eyebrow: { color: "#a66b2c", fontWeight: "700", letterSpacing: 1.5, marginBottom: 12 },
  title: { color: "#162b4d", fontSize: 34, lineHeight: 40, fontWeight: "800", marginBottom: 16 },
  body: { color: "#506079", fontSize: 17, lineHeight: 25, marginBottom: 24 },
  list: { gap: 12, marginBottom: 24 },
  card: { backgroundColor: "#ffffff", borderRadius: 16, padding: 16, borderWidth: 1, borderColor: "#e1e5eb" },
  cardTitle: { color: "#162b4d", fontSize: 17, fontWeight: "700", marginBottom: 4 },
  cardBody: { color: "#607089", lineHeight: 21 },
  button: { backgroundColor: "#162b4d", borderRadius: 12, padding: 16, alignItems: "center" },
  buttonText: { color: "#ffffff", fontSize: 16, fontWeight: "700" },
  note: { color: "#7b8798", fontSize: 12, lineHeight: 17, marginTop: 16, textAlign: "center" }
});
