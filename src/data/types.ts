export type TxType = 'income' | 'expense';

export interface Transaction {
  id: string;
  type: TxType;
  amountSatang: number;
  category: string;
  note: string | null;
  occurredOn: string; // YYYY-MM-DD
  createdAt: string;
}

export type NewTransaction = Omit<Transaction, 'id' | 'createdAt'>;

/** ชั้นข้อมูลของแอป แยกออกจากหน้าจอ เพื่อสลับระหว่างโหมดทดลอง (เก็บในเครื่อง) และ Supabase ได้ */
export interface DataStore {
  listByMonth(month: string): Promise<Transaction[]>;
  get(id: string): Promise<Transaction | null>;
  create(tx: NewTransaction): Promise<Transaction>;
  update(id: string, tx: NewTransaction): Promise<Transaction>;
  remove(id: string): Promise<void>;
  listAll(): Promise<Transaction[]>;
}

export class AppError extends Error {
  constructor(
    public readonly userMessage: string,
    cause?: unknown,
  ) {
    super(userMessage, { cause });
  }
}

export function userMessageOf(err: unknown): string {
  if (err instanceof AppError) return err.userMessage;
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return 'ไม่มีการเชื่อมต่ออินเทอร์เน็ต กรุณาตรวจสอบแล้วลองใหม่';
  }
  return 'เกิดข้อผิดพลาดบางอย่าง กรุณาลองใหม่อีกครั้ง';
}
