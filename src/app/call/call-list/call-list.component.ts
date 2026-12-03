import { Component } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CallRecord } from 'src/app/models/call-record.model';
import { CallRecordService } from 'src/app/services/call-record.service';
import { ListConfig } from 'src/app/shared/generic-list/generic-list.model';
import { CallFormComponent } from '../call-form/call-form.component';
import { FilterConfig } from 'src/app/shared/generic-filter/generic-filter.model';

@Component({
  selector: 'app-call-list',
  templateUrl: './call-list.component.html',
  styleUrls: ['./call-list.component.scss'],
})
export class CallListComponent {
  callRecords: CallRecord[] = [];
  listConfig: ListConfig = {
    title: 'Call Management',
    addButtonText: 'Add Call-Record',
    searchPlaceholder: 'Search by customer, complaint...',
    noDataMessage: 'No call records found',
    columns: [
      {
        key: 'callId',
        label: 'Call ID',
        sortable: true,
      },
      {
        key: 'customerName',
        label: 'Customer',
        sortable: true,
      },
      {
        key: 'contactPerson',
        label: 'Contact Person',
        sortable: true,
      },
      {
        key: 'complaint',
        label: 'Complaint',
        sortable: true,
      },
      {
        key: 'callDateTime',
        label: 'Date',
        sortable: true,
        type: 'datetime',
      },
      {
        key: 'callLoggedBy',
        label: 'Logged By',
        sortable: true,
      },
      {
        key: 'assignee',
        label: 'Assignee',
        sortable: true,
      },
      {
        key: 'assignedDate',
        label: 'Assigned Date',
        sortable: true,
        type: 'date',
      },
      {
        key: 'status',
        label: 'Status',
        sortable: true,
      },
      {
        key: 'reason',
        label: 'Reason',
        sortable: true,
      },
      {
        key: 'modifiedBy',
        label: 'Modified By',
        sortable: true,
      },
      {
        key: 'modifiedAt',
        label: 'Modified At',
        sortable: true,
        type: 'datetime',
      },
    ],
    actions: {
      edit: true,
      delete: true,
    },
  };

  filterConfig: FilterConfig = {
    fields: [
      {
        key: 'customerId',
        label: 'Customer',
      },

      {
        key: 'status',
        label: 'Status',
        options: [
          {
            label: 'Pending',
            value: 'PENDING',
          },
          {
            label: 'Under Process',
            value: 'UNDER_PROCESS',
          },
          {
            label: 'Completed',
            value: 'COMPLETED',
          },
          {
            label: 'Attended - Not Completed',
            value: 'ATTENDED_NOT_COMPLETED',
          },
        ],
      },

      {
        key: 'complaintId',
        label: 'Complaint',
      },

      {
        key: 'assigneeId',
        label: 'Assignee',
      },

      // {
      //   key: 'callDateTime',
      //   label: 'Call Date',
      //   type: 'date',
      //   operator: 'EQUALS'
      // }
    ]
  };

  constructor(
    private callRecordService: CallRecordService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar,
  ) {}

  ngOnInit(): void {
    this.loadCallRecords();
  }

  loadCallRecords(): void {
    this.callRecordService.getAll().subscribe({
      next: (data) => {
        this.callRecords = data;
      },
      error: (error) => {
        console.error('Error fetching call records:', error);
        this.snackBar.open('Failed to load call records', 'Close', {
          duration: 3000,
        });
      },
    });
  }

  openForm(callRecord?: CallRecord): void {
    // Logic to open a form for adding or editing a call record
    // You can use MatDialog to open a dialog with the form component
    const dialogRef = this.dialog.open(CallFormComponent, {
      width: '1000px',
      data: callRecord || null,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.loadCallRecords(); // Reload the call records after adding/editing
      }
    });
  }

  deleteCallRecord(callRecord: CallRecord): void {
    // Logic to delete a call record
    // You can show a confirmation dialog before deletion
    const id = callRecord.callId;
    if (!id) return;

    if (confirm(`Are you sure you want to delete call record with ID ${id}?`)) {
      this.callRecordService.delete(id).subscribe({
        next: () => {
          this.snackBar.open('Call record deleted successfully', 'Close', {
            duration: 3000,
          });
          this.loadCallRecords(); // Reload the call records after deletion
        },
        error: (error) => {
          console.error('Error deleting call record:', error);
          this.snackBar.open('Failed to delete call record', 'Close', {
            duration: 3000,
          });
        },
      });
    }
  }
}
