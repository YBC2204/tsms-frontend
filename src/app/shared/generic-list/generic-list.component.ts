import {AfterViewInit,Component,EventEmitter,Input,OnChanges,Output,SimpleChanges,ViewChild,} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';

import { ListConfig, ListColumnConfig } from './generic-list.model';

@Component({
  selector: 'app-generic-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
  ],
  templateUrl: './generic-list.component.html',
  styleUrls: ['./generic-list.component.scss'],
})
export class GenericListComponent implements AfterViewInit, OnChanges {
  @Input() config!: ListConfig;
  @Input() data: any[] = [];
  @Input() actionsWidth = 110;
  @Input() showAddButton = true;

  @Output() add = new EventEmitter<void>();
  @Output() edit = new EventEmitter<any>();
  @Output() delete = new EventEmitter<any>();
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  dataSource = new MatTableDataSource<any>();
  searchText = '';

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['data']) {
      this.dataSource.data = this.data || [];

      // ViewChild may not be initialized when data first arrives.
      if (this.paginator) {
        this.dataSource.paginator = this.paginator;
      }

      if (this.sort) {
        this.dataSource.sort = this.sort;
      }
    }
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  get displayedColumns(): string[] {
    const columns = this.config?.columns?.map((column) => column.key) || [];

    if (this.config?.actions) {
      const hasActions = this.config.actions.edit || this.config.actions.delete;

      if (hasActions) {
        columns.push('actions');
      }
    }

    return columns;
  }

  applyFilter(): void {
    this.dataSource.filter = this.searchText.trim().toLowerCase();

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  getColumnValue(row: any, column: ListColumnConfig): any {
    if (!row || !column.key) {
      return '';
    }

    const value = column.key
      .split('.')
      .reduce((current, key) => current?.[key], row);

    return value;
  }

  formatValue(row: any, column: ListColumnConfig): string {
    const value = this.getColumnValue(row, column);

    if (value === null || value === undefined || value === '') {
      return '-';
    }

    switch (column.type) {
      case 'date':
        return this.formatDate(value);

      case 'datetime':
        return this.formatDateTime(value);

      case 'number':
        return `${value}${column.suffix ?? ''}`;

      default:
        return `${value}${column.suffix ?? ''}`;
    }
  }

  private formatDate(value: any): string {
    if (!value) {
      return '-';
    }

    return new Date(value).toLocaleDateString();
  }

  private formatDateTime(value: any): string {
    if (!value) {
      return '-';
    }

    return new Date(value).toLocaleString();
  }

  get noDataMessage(): string {
    return this.config?.noDataMessage || 'No records found';
  }

  get tableMinWidth(): string {
  const columns = this.config?.columns || [];

  // Sum only the fixed (non-%) column widths — % columns are expected
  // to divide up the base 100% themselves.
  const extraPx = columns
    .filter(c => c.width && !String(c.width).includes('%'))
    .reduce((sum, c) => sum + (parseInt(String(c.width), 10) || 0), 0);

  const actionsPx = this.config?.actions
    ? (this.config.actions.edit || this.config.actions.delete ? this.actionsWidth : 0)
    : 0;

  const total = extraPx + actionsPx;

  return total > 0 ? `calc(100% + ${total}px)` : '100%';
}
}
