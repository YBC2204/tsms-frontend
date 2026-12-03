import { Component, EventEmitter, Input, Output, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';

import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

import {FilterRequest,FilterCriteria, FilterConfig} from './generic-filter.model';

@Component({
  selector: 'app-generic-filter',
  standalone: true,

  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
  ],
  templateUrl: './generic-filter.component.html',
  styleUrls: ['./generic-filter.component.scss'],
})
export class GenericFilterComponent {
  @Input() config!: FilterConfig;
  @Output() filterChange = new EventEmitter<FilterRequest>();

  form: FormGroup = this.fb.group({});

  constructor(private fb: FormBuilder) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['config'] && this.config) {
      this.createForm();
    }
  }

  private createForm(): void {
    const controls = this.config.fields.reduce(
      (acc, field) => {
        acc[field.key] = [null];
        return acc;
      },
      {} as Record<string, any>,
    );

    this.form = this.fb.group(controls);
  }

  applyFilters(): void {
    const values = this.form.value;
    const filters: FilterCriteria[] = this.config.fields
      .filter(
        (field) =>
          values[field.key] !== null &&
          values[field.key] !== undefined &&
          values[field.key] !== '',
      )
      .map((field) => ({
        field: field.key,
        operator: 'EQUALS',
        value: values[field.key],
      }));

    const request: FilterRequest = {
      filters: filters,
    };

    this.filterChange.emit(request);
  }

  clearFilters(): void {
    this.form.reset();
    this.filterChange.emit({ filters: [] });
  }

  trackByKey(_: number, field: { key: string }): string {
    return field.key;
  }
}