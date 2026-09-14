export type ListColumnType =
  | 'text'
  | 'number'
  | 'date'
  | 'datetime';

export interface ListColumnConfig {
  key: string;
  label: string;
  sortable?: boolean;
  type?: ListColumnType;
  suffix?: string;
  width?: string;
}

export interface ListActionConfig {
  edit?: boolean;
  delete?: boolean;
}

export interface ListConfig {
  title: string;
  addButtonText?: string;
  searchPlaceholder?: string;
  noDataMessage?: string;
  columns: ListColumnConfig[];
  actions?: ListActionConfig;
}