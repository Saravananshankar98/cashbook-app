import AsyncStorage from "@react-native-async-storage/async-storage";
import { Book } from "../types";

const KEY = "CASHBOOK_BOOKS";

export const saveBooks = async (books: Book[]) => {
  await AsyncStorage.setItem(KEY, JSON.stringify(books));
};

export const loadBooks = async (): Promise<Book[]> => {
  const data = await AsyncStorage.getItem(KEY);
  return data ? JSON.parse(data) : [];
};
