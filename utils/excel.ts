import * as XLSX from "xlsx";
import { Entry } from "../app/types";

export const parseExcel = async (uri: string): Promise<Entry[]> => {
  const response = await fetch(uri);
  const arrayBuffer = await response.arrayBuffer();

  const workbook = XLSX.read(arrayBuffer, { type: "array" });
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];

  const rawData: any[] = XLSX.utils.sheet_to_json(sheet);

  return rawData.map((row, index) => ({
    id: String(index),
    date: row.Date,
    title: row.Title,
    amount: Number(row.Amount),
    type: row.Type.toLowerCase(),
  }));
};
