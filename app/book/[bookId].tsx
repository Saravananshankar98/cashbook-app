import { View, Text, FlatList, Pressable, StyleSheet } from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { useEffect, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Book } from "../../types";
import { loadBooks } from "../../utils/storage";

export default function BookDetails() {
  const { bookId } = useLocalSearchParams();
  const [book, setBook] = useState<Book | null>(null);

  useEffect(() => {
    loadBooks().then((books) => {
      setBook(books.find((b) => b.id === bookId) || null);
    });
  }, []);

  if (!book) return null;

  const totalIn = book.entries
    .filter((e) => e.type === "in")
    .reduce((s, e) => s + e.amount, 0);
  const totalOut = book.entries
    .filter((e) => e.type === "out")
    .reduce((s, e) => s + e.amount, 0);
  const balance = totalIn - totalOut;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} />
        </Pressable>

        <Text style={styles.title}>{book.name}</Text>
      </View>
      <View style={styles.card}>
        <Text>Net Balance: ₹{balance}</Text>
        <Text style={{ color: "green" }}>Total In (+): ₹{totalIn}</Text>
        <Text style={{ color: "red" }}>Total Out (-): ₹{totalOut}</Text>
      </View>

      <FlatList
        data={book.entries}
        keyExtractor={(e) => e.id}
        renderItem={({ item }) => (
          <Pressable
            style={styles.row}
            onPress={() =>
              router.push({
                pathname: "/entry/add",
                params: { bookId, ...item },
              })
            }
          >
            <Text>{item.remark || "Cash"}</Text>
            <Text style={{ color: item.type === "in" ? "green" : "red" }}>
              ₹{item.amount}
            </Text>
          </Pressable>
        )}
      />

      <View style={styles.bottomRow}>
        <Pressable
          style={[styles.btn, { backgroundColor: "green" }]}
          onPress={() =>
            router.push({
              pathname: "/entry/add",
              params: { bookId, type: "in" },
            })
          }
        >
          <Text style={styles.btnText}>＋ CASH IN</Text>
        </Pressable>

        <Pressable
          style={[styles.btn, { backgroundColor: "red" }]}
          onPress={() =>
            router.push({
              pathname: "/entry/add",
              params: { bookId, type: "out" },
            })
          }
        >
          <Text style={styles.btnText}>－ CASH OUT</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, marginTop: 40 },
  title: { fontSize: 20, marginBottom: 10 },
  card: { padding: 15, borderWidth: 1, marginBottom: 10 },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  bottomRow: {
    flexDirection: "row",
    marginTop: 10,
  },
  btn: {
    flex: 1,
    padding: 14,
    marginHorizontal: 5,
    alignItems: "center",
    borderRadius: 6,
  },
  btnText: { color: "#fff" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  backBtn: {
    marginRight: 10,
  },
});
