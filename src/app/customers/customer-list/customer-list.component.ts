import { Component, OnInit, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Customer } from '../../models/models';
import { CustomerService } from '../../services/customer.service';
import { CustomerFormComponent } from '../customer-form/customer-form.component';
import { ListConfig } from 'src/app/shared/generic-list/generic-list.model';

@Component({
  selector: 'app-customer-list',
  templateUrl: './customer-list.component.html',
  styleUrls: ['./customer-list.component.scss']
})
export class CustomerListComponent implements OnInit {
  // displayedColumns: string[] = [
  //   'customerId', 'customerName', 'contactPerson', 'mobileNo',
  //   'emailId', 'category', 'distance', 'actions'
  // ];
  customers: Customer[] = [];
  listConfig: ListConfig = {
    title: 'Customer Management',
    addButtonText: 'Add Customer',
    searchPlaceholder:'Search by name, email, contact...',
    noDataMessage:'No customers found',
    columns: [
      {
        key: 'customerId',
        label: 'ID',
        sortable: true
      },
      {
        key: 'customerName',
        label: 'Customer Name',
        sortable: true
      },
      {
        key: 'contactPerson',
        label: 'Contact Person',
        sortable: true
      },
      {
        key: 'mobileNo',
        label: 'Mobile No.'
      },
      {
        key: 'emailId',
        label: 'Email'
      },
      {
        key: 'category.name',
        label: 'Category',
        sortable: true
      },
      {
        key: 'distance',
        label: 'Distance',
        sortable: true,
        type: 'number',
        suffix: ' km'
      }
    ],
    actions: {
      edit: true,
      delete: true
    }
  };

  constructor(
    private customerService: CustomerService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadCustomers();
  }


  loadCustomers(): void {
    this.customerService.getAll().subscribe({
      next: (data) => {
        this.customers = data;
      },
      error: (err) => this.snackBar.open('Error loading customers', 'Close', { duration: 3000 })
    });
  }

  openForm(customer?: Customer): void {
    const dialogRef = this.dialog.open(CustomerFormComponent, {
      width: '700px',
      data: customer || null
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadCustomers();
      }
    });
  }

  deleteCustomer(customer: Customer): void {
    const id = customer.customerId;
    if (!id) {
      return;
    }
    if (confirm('Are you sure you want to delete this customer?')) {
      this.customerService.delete(id).subscribe({
        next: () => {
          this.snackBar.open('Customer deleted successfully', 'Close', { duration: 3000 });
          this.loadCustomers();
        },
        error: (err) => this.snackBar.open('Error deleting customer', 'Close', { duration: 3000 })
      });
    }
  }
}
