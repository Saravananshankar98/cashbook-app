import {
  View,
  Text,
  FlatList,
  Pressable,
  Modal,
  TextInput,
  StyleSheet,
  Alert,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { router } from "expo-router";
import { Book } from "../types";
import { loadBooks, saveBooks } from "../utils/storage";

type ModalMode = "add" | "edit" | null;

export default function Home() {
  const [books, setBooks] = useState<Book[]>([]);
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [bookName, setBookName] = useState("");
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [showMenu, setShowMenu] = useState(false);

  useEffect(() => {
    loadBooks().then(setBooks);
  }, []);

  // ========================
  // OPEN MODALS
  // ========================
  const openAddModal = () => {
    setBookName("");
    setSelectedBook(null);
    setModalMode("add");
  };

  const openEditModal = () => {
    if (!selectedBook) return;
    setBookName(selectedBook.name);
    setShowMenu(false);
    setModalMode("edit");
  };

  const closeModal = () => {
    setModalMode(null);
  };

  // ========================
  // SUBMIT (ADD / EDIT)
  // ========================
  const submitBook = () => {
    const name = bookName.trim();
    if (!name) return;

    const exists = books.some(
      (b) =>
        b.name.toLowerCase() === name.toLowerCase() && b.id !== selectedBook?.id
    );

    if (exists) {
      Alert.alert("Error", "Book name already exists");
      return;
    }

    // ADD
    if (modalMode === "add") {
      const newBook: Book = {
        id: Date.now().toString(),
        name,
        entries: [],
        updatedAt: Date.now(),
      };

      const updated = [newBook, ...books];
      setBooks(updated);
      saveBooks(updated);
      closeModal();
      router.push(`/book/${newBook.id}`);
    }

    // EDIT
    if (modalMode === "edit" && selectedBook) {
      const updated = books.map((b) =>
        b.id === selectedBook.id ? { ...b, name, updatedAt: Date.now() } : b
      );

      setBooks(updated);
      saveBooks(updated);
      closeModal();
    }
  };

  // ========================
  // DELETE
  // ========================
  const deleteBook = (book: Book | null) => {
    console.log("book", book);
    setShowMenu(false);
    if (Platform.OS === "web") {
      const ok = window.confirm("Are you sure you want to delete this book?");
      if (!ok) return;

      const updated = books.filter((b) => b.id !== book?.id);
      setBooks(updated);
      saveBooks(updated);
      return;
    }

    Alert.alert("Delete Book", "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          const updated = books.filter((b) => b.id !== book?.id);
          setBooks(updated);
          saveBooks(updated);
        },
      },
    ]);
  };

  // ========================
  // DUPLICATE
  // ========================
  const duplicateBook = (book: Book | null) => {
    if (!book) return;

    setShowMenu(false);

    // 🌐 WEB (Laptop / Browser)
    if (Platform.OS === "web") {
      const ok = window.confirm(
        `Are you sure you want to duplicate "${book.name}"?`
      );
      if (!ok) return;

      const copy: Book = {
        ...book,
        id: Date.now().toString(),
        name: `${book.name} Copy`,
        updatedAt: Date.now(),
      };

      const updated = [copy, ...books];
      setBooks(updated);
      saveBooks(updated);
      return;
    }

    // 📱 MOBILE (Android / iOS)
    Alert.alert(
      "Duplicate Book",
      `Are you sure you want to duplicate "${book.name}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Duplicate",
          onPress: () => {
            const copy: Book = {
              ...book,
              id: Date.now().toString(),
              name: `${book.name} Copy`,
              updatedAt: Date.now(),
            };

            const updated = [copy, ...books];
            setBooks(updated);
            saveBooks(updated);
          },
        },
      ]
    );
  };
  // ========================
  // MENU ITEM
  // ========================
  const MenuItem = ({ icon, text, onPress, danger = false }: any) => (
    <Pressable style={styles.menuItem} onPress={onPress}>
      <Ionicons name={icon} size={20} color={danger ? "red" : "#444"} />
      <Text style={[styles.menuText, danger && { color: "red" }]}>{text}</Text>
    </Pressable>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Your Books</Text>

      <FlatList
        data={books}
        keyExtractor={(b) => b.id}
        renderItem={({ item }) => (
          <Pressable
            style={styles.book}
            onPress={() => router.push(`/book/${item.id}`)}
          >
            <View>
              <Text style={styles.bookName}>{item.name}</Text>
              <Text style={styles.date}>
                Updated on{" "}
                {item.updatedAt ? new Date(item.updatedAt).toDateString() : "—"}
              </Text>
            </View>

            <Pressable
              onPress={() => {
                setSelectedBook(item);
                setShowMenu(true);
              }}
            >
              <Ionicons name="ellipsis-vertical" size={20} />
            </Pressable>
          </Pressable>
        )}
      />

      {/* ADD BUTTON */}
      <Pressable style={styles.addBtn} onPress={openAddModal}>
        <Text style={styles.addText}>＋ ADD NEW BOOK</Text>
      </Pressable>

      {/* 3 DOT MENU MODAL */}
      <Modal transparent visible={showMenu} animationType="fade">
        <Pressable
          style={styles.menuOverlay}
          onPress={() => setShowMenu(false)}
        >
          <View style={styles.menu}>
            <MenuItem
              icon="create-outline"
              text="Rename"
              onPress={openEditModal}
            />
            <MenuItem
              icon="copy-outline"
              text="Duplicate Book"
              onPress={() => duplicateBook(selectedBook)}
            />
            <MenuItem
              icon="trash-outline"
              text="Delete Book"
              danger
              onPress={() => deleteBook(selectedBook)}
            />
          </View>
        </Pressable>
      </Modal>

      {/* ADD / EDIT MODAL */}
      <Modal transparent visible={modalMode !== null} animationType="slide">
        <View style={styles.modalWrap}>
          <View style={styles.modal}>
            <View style={styles.modalHeader}>
              <Pressable onPress={closeModal}>
                <Ionicons name="close" size={26} />
              </Pressable>

              <Text style={styles.modalTitle}>
                {modalMode === "add" ? "Add New Book" : "Edit Book"}
              </Text>
            </View>

            <TextInput
              placeholder="Enter Book Name"
              value={bookName}
              onChangeText={setBookName}
              style={styles.input}
            />

            <Pressable style={styles.saveBtn} onPress={submitBook}>
              <Text style={{ color: "#fff" }}>
                {modalMode === "add" ? "＋ ADD BOOK" : "SAVE CHANGES"}
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

// ========================
// STYLES
// ========================
const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, marginTop: 40 },
  heading: { fontSize: 20, marginBottom: 10 },

  book: {
    padding: 15,
    borderBottomWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
  },

  bookName: { fontSize: 16, fontWeight: "500" },
  date: { fontSize: 12, color: "#777", marginTop: 2 },

  addBtn: {
    backgroundColor: "#2563eb",
    padding: 14,
    borderRadius: 30,
    alignItems: "center",
    marginVertical: 10,
  },

  addText: { color: "#fff", fontWeight: "600" },

  modalWrap: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.4)",
  },

  modal: {
    backgroundColor: "#fff",
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },

  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },

  modalTitle: { fontSize: 18, fontWeight: "600" },

  input: {
    borderWidth: 1,
    padding: 10,
    marginBottom: 10,
    borderRadius: 6,
  },

  saveBtn: {
    backgroundColor: "#2563eb",
    padding: 12,
    alignItems: "center",
    borderRadius: 6,
  },

  menuOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.3)",
    justifyContent: "center",
    alignItems: "center",
  },

  menu: {
    backgroundColor: "#fff",
    width: 250,
    borderRadius: 10,
    padding: 10,
  },

  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
  },

  menuText: {
    marginLeft: 10,
    fontSize: 16,
  },
});
