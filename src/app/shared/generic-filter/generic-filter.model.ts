export interface FilterOption {
  label: string;
  value: any;
}

export interface FilterFieldConfig {
  key: string;
  label: string;
  options?: FilterOption[];
}

export interface FilterConfig {
  fields: FilterFieldConfig[];
}

export interface FilterCriteria {
  field: string;
  operator: 'EQUALS';
  value: any;
}

export interface FilterRequest {
  filters: FilterCriteria[];
  page?: number;
  size?: number;
  sortBy?: string;
  sortDirection?: 'ASC' | 'DESC';
}