import { ImportMessage } from './product-import';

export type BulkUpdateRowStatus = 'CHANGE' | 'CHANGE_WARNING' | 'UNCHANGED' | 'ERROR';

/** One value that moves. Long texts are shortened by the server. */
export interface BulkUpdateChange {
  /** The key of the value, as in ImportMessage.field. */
  field: string;
  /** Header of its column in the sheet. */
  column: string | null;
  cell: string | null;
  before: string | null;
  after: string | null;
}

export interface BulkUpdateRow {
  /** Row in the main sheet; null when the SKU is only in the SEO sheet. */
  rowNo: number | null;
  seoRowNo: number | null;
  sku: string;
  productId: number | null;
  productName: string | null;
  status: BulkUpdateRowStatus;
  changes: BulkUpdateChange[];
  messages: ImportMessage[];
}

/** What an update sheet would change (preview) or did change (apply). */
export interface BulkUpdateResponse {
  applied: boolean;
  changed: number;
  unchanged: number;
  errors: number;
  warnings: number;
  rows: BulkUpdateRow[];
}
