export type Entry = {
  id: string;
  amount: number;
  type: "in" | "out";
  remark?: string;
  date: string;
};

export type Book = {
  id: string;
  name: string;
  entries: Entry[];
  updatedAt: any;
};
