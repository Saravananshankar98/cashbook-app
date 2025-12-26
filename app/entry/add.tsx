import { View, TextInput, Pressable, Text, StyleSheet } from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { loadBooks, saveBooks } from "../../utils/storage";

export default function AddEntry() {
  const params = useLocalSearchParams();
  const isEdit = !!params.id;

  const save = async () => {
    const books = await loadBooks();
    const book = books.find((b) => b.id === params.bookId);
    if (!book) return;

    const entry = {
      id: params.id || Date.now().toString(),
      amount: Number(params.amount),
      type: params.type,
      remark: params.remark || "",
      date: new Date().toISOString(),
    };

    const index = book.entries.findIndex((e) => e.id === entry.id);
    if (index >= 0) book.entries[index] = entry;
    else book.entries.unshift(entry);

    await saveBooks(books);
    router.back();
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} />
        </Pressable>

        <Text style={styles.heading}>
          {isEdit ? "Edit Entry" : "Add Entry"}
        </Text>
      </View>

      <TextInput
        placeholder="Amount"
        keyboardType="numeric"
        defaultValue={String(params.amount || "")}
        onChangeText={(v) => (params.amount = v)}
        style={styles.input}
      />

      <TextInput
        placeholder="Remark"
        defaultValue={String(params.remark || "")}
        onChangeText={(v) => (params.remark = v)}
        style={styles.input}
      />

      <Pressable style={styles.saveBtn} onPress={save}>
        <Text style={{ color: "#fff" }}>SAVE</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, marginTop: 40 },
  input: {
    borderWidth: 1,
    padding: 12,
    marginBottom: 10,
    borderRadius: 6,
  },
  saveBtn: {
    backgroundColor: "#2563eb",
    padding: 14,
    alignItems: "center",
    borderRadius: 6,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  backBtn: {
    marginRight: 10,
  },
  heading: { fontSize: 22, marginBottom: 20 },
});
