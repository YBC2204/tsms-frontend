import { Employee, Customer, LookupCategory } from './models';

export interface CallRecord {
  callId?: number;

  customerId: number;
  customerName?: string;

  contactPerson?: string;
  contactNumber?: string;

  complaintId: number;
  complaint?: string;

  callDateTime?: string;

  callLoggedById: number;
  callLoggedBy?: string;

  assigneeId?: number;
  assignee?: string;

  assignedDate?: string;

  status?: CallStatus;

  reason?: string;

  modifiedBy?: string;
  modifiedAt?: string;
}

export interface CallRecordRequest {
  customerId: number;
  contactPerson?: string;
  contactNumber?: string;
  complaintId: number;
  callLoggedById: number;
  assigneeId?: number;
  assignedDate?: string;
  status?: CallStatus;
  reason?: string;
}

export enum CallStatus {
  PENDING = 'PENDING',
  UNDER_PROCESS = 'UNDER_PROCESS',
  COMPLETED = 'COMPLETED',
  ATTENDED_NOT_COMPLETED = 'ATTENDED_NOT_COMPLETED'
}