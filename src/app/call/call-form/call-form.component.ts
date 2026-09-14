import { Component, Inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CallRecord, CallRecordRequest, CallStatus } from 'src/app/models/call-record.model';
import { Customer, Employee, LookupCategory } from 'src/app/models/models';
import { CallRecordService } from 'src/app/services/call-record.service';
import { CustomerService } from 'src/app/services/customer.service';
import { EmployeeService } from 'src/app/services/employee.service';
import { LookupService } from 'src/app/services/lookup.service';

@Component({
  selector: 'app-call-form',
  templateUrl: './call-form.component.html',
  styleUrls: ['./call-form.component.scss'],
})
export class CallFormComponent {
  form!: FormGroup;

  callRecords: CallRecord[] = [];
  customers: Customer[] = [];
  employees: Employee[] = [];
  complaints: LookupCategory[] = [];

  isEdit = false;
  isCompleted = false;

  currentStatus: CallStatus = CallStatus.PENDING;
  availableStatuses: CallStatus[] = [];
  CallStatus = CallStatus; // Expose enum to template

  constructor(
    private fb: FormBuilder,
    private callService: CallRecordService,
    private lookupService: LookupService,
    private employeeService: EmployeeService,
    private customerService: CustomerService,
    private dialogRef: MatDialogRef<CallFormComponent>,
    private snackBar: MatSnackBar,

    @Inject(MAT_DIALOG_DATA) public data: CallRecord | null,
  ) {}

  ngOnInit(): void {
    this.isEdit = !!this.data;
    this.loadCustomers();
    this.loadEmployees();
    this.loadComplaints();
    this.initForm();
    this.setupFormBehaviour();
    this.updateAvailableStatuses();
    this.statusValueChangesSubscription();
  }

  loadCustomers(): void {
    this.customerService.getAll().subscribe({
      next: (data) => {
        this.customers = data;
      },
      error: (error) => {
        this.snackBar.open('Error loading customers', 'Close', {
          duration: 3000,
        });
      },
    });
  }

  loadEmployees(): void {
    this.employeeService.getAll().subscribe({
      next: (data) => {
        this.employees = data;
      },

      error: () => {
        this.snackBar.open('Error loading employees', 'Close', {
          duration: 3000,
        });
      },
    });
  }

  loadComplaints(): void {
    this.lookupService.getByType('COMPLAINT').subscribe({
      next: (data) => {
        this.complaints = data;
      },

      error: () => {
        this.snackBar.open('Error loading complaints', 'Close', {
          duration: 3000,
        });
      },
    });
  }

  private initForm(): void {
    this.currentStatus = this.data?.status || CallStatus.PENDING;

    this.form = this.fb.group({
      customerId: [this.data?.customerId || null, Validators.required],
      contactPerson: [this.data?.contactPerson || ''],
      contactNumber: [this.data?.contactNumber || ''],
      complaintId: [this.data?.complaintId || null, Validators.required],
      callDateTime: [
        this.data?.callDateTime ? new Date(this.data.callDateTime) : new Date(),
      ],
      callLoggedById: [this.data?.callLoggedById || null, Validators.required],
      assigneeId: [this.data?.assigneeId || undefined],
      assignedDate: [this.data?.assignedDate || undefined],
      status: [this.currentStatus],
      reason: [this.data?.reason || ''],
    });

    if (this.currentStatus === CallStatus.COMPLETED) {
      this.isCompleted = true;
      this.form.disable();
    }
    if(this.currentStatus === CallStatus.PENDING){
      this.form.get('status')?.disable();
    }
  }

  setupFormBehaviour(): void {
    this.form.get('assigneeId')?.valueChanges.subscribe((assigneeId) => {
      if (!this.isEdit || this.isCompleted) {
        return;
      }

      if (this.currentStatus === CallStatus.PENDING && assigneeId) {
        this.currentStatus = CallStatus.UNDER_PROCESS;

        this.form.get('status')?.setValue(CallStatus.UNDER_PROCESS);
        this.updateAvailableStatuses();
      }
      this.updateAssignedDateValidation();
    });
  }

  updateAvailableStatuses(): void {
    switch (this.currentStatus) {
      case CallStatus.PENDING:
        this.availableStatuses = [CallStatus.UNDER_PROCESS];
        break;
      case CallStatus.UNDER_PROCESS:
        this.availableStatuses = [
          CallStatus.COMPLETED,
          CallStatus.ATTENDED_NOT_COMPLETED,
        ];
        break;
      case CallStatus.ATTENDED_NOT_COMPLETED:
        this.availableStatuses = [CallStatus.COMPLETED];
        break;
      case CallStatus.COMPLETED:
        this.availableStatuses = [CallStatus.COMPLETED];
        break;
      default:
        this.availableStatuses = [];
    }
  }

  updateAssignedDateValidation(): void {
    const assigneeIdControl = this.form.get('assigneeId');
    const assignedDateControl = this.form.get('assignedDate');
    if (assigneeIdControl?.value) {
      assignedDateControl?.setValidators([Validators.required]);
    } else {
      assignedDateControl?.clearValidators();
    }
    assignedDateControl?.updateValueAndValidity();
  }

  statusValueChangesSubscription(): void {
  this.form.get('status')?.valueChanges.subscribe(() => {
    this.updateReasonValidation();
  });
}


  updateReasonValidation(): void {
    const statusControl = this.form.get('status');
    const reasonControl = this.form.get('reason');
    if (statusControl?.value === CallStatus.ATTENDED_NOT_COMPLETED) {
      reasonControl?.setValidators([Validators.required]);
    } else {
      reasonControl?.clearValidators();
    }
    reasonControl?.updateValueAndValidity();
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    if (this.isCompleted) {
      return;
    }

    const formValue = this.form.getRawValue();

    const callRequest: CallRecordRequest = {
      customerId: formValue.customerId,
      contactPerson: formValue.contactPerson,
      contactNumber: formValue.contactNumber,
      complaintId: formValue.complaintId,
      callLoggedById: formValue.callLoggedById,
      assigneeId: formValue.assigneeId,
      assignedDate: formValue.assignedDate,
      status: this.isEdit ? formValue.status : CallStatus.PENDING,
      reason: formValue.reason || undefined,
    };

    const obs = this.isEdit
      ? this.callService.update(this.data!.callId!, callRequest)
      : this.callService.create(callRequest);

    obs.subscribe({
      next: () => {
        this.snackBar.open(
          `Call ${this.isEdit ? 'Updated' : 'Created'} Successfully`,
          'Close',
          { duration: 3000 },
        );
        this.dialogRef.close(true);
      },
      error: () => {
        this.snackBar.open(
          `Error ${this.isEdit ? 'Updating' : 'Creating'} Call`,
          'Close',
          { duration: 3000 },
        );
      },
    });
  }

  onCancel(): void {
    this.dialogRef.close(false);
  }

  getStatusLabel(status: CallStatus): string {
    switch (status) {
      case CallStatus.PENDING:
        return 'Pending';
      case CallStatus.UNDER_PROCESS:
        return 'Under Process';
      case CallStatus.COMPLETED:
        return 'Completed';
      case CallStatus.ATTENDED_NOT_COMPLETED:
        return 'Attended - Not Completed';
      default:
        return status;
    }
  }
}