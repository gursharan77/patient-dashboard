import { Component, OnInit, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { DropdownModule } from 'primeng/dropdown';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { DividerModule } from 'primeng/divider';
import { MessageService } from 'primeng/api';

import { PatientService } from '../../shared/services/patient.service';
import { SpinnerComponent } from '../../shared/components/spinner/spinner.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { Patient, PatientStatus } from '../../models/patient.model';

interface SelectOption {
  label: string;
  value: PatientStatus;
}

@Component({
  selector: 'app-patient-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    CardModule,
    ButtonModule,
    DropdownModule,
    TagModule,
    ToastModule,
    DividerModule,
    SpinnerComponent,
    StatusBadgeComponent,
  ],
  templateUrl: './patient-detail.component.html',
  styleUrls: ['./patient-detail.component.scss'],
})
export class PatientDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly patientService = inject(PatientService);
  private readonly messageService = inject(MessageService);

  readonly loading = signal(false);
  readonly updating = signal(false);
  readonly patient = signal<Patient | null>(null);
  readonly selectedStatus = signal<PatientStatus>('pending');

  readonly patientId = computed(() => this.route.snapshot.paramMap.get('id') ?? '');

  readonly fullName = computed(() => {
    const p = this.patient();
    return p ? `${p.firstName} ${p.lastName}` : '';
  });

  readonly statusOptions: SelectOption[] = [
    { label: 'Active', value: 'active' },
    { label: 'Pending', value: 'pending' },
    { label: 'Inactive', value: 'inactive' },
  ];

  ngOnInit(): void {
    this.loadPatient();
  }

  loadPatient(): void {
    const id = this.patientId();
    if (!id) {
      void this.router.navigate(['/dashboard']);
      return;
    }

    this.loading.set(true);
    this.patientService.getPatientById(id).subscribe({
      next: (p) => {
        this.patient.set(p);
        this.selectedStatus.set(p.status);
        this.loading.set(false);
      },
      error: (err: { status?: number }) => {
        this.loading.set(false);
        const detail =
          err.status === 404 ? 'Patient not found.' : 'Failed to load patient details.';
        this.messageService.add({ severity: 'error', summary: 'Error', detail });
        setTimeout(() => void this.router.navigate(['/dashboard']), 2000);
      },
    });
  }

  onStatusChange(newStatus: PatientStatus): void {
    const id = this.patientId();
    if (!id || newStatus === this.patient()?.status) return;

    this.updating.set(true);
    this.patientService.updatePatientStatus(id, newStatus).subscribe({
      next: (updated) => {
        this.patient.set(updated);
        this.selectedStatus.set(updated.status);
        this.updating.set(false);
        this.messageService.add({
          severity: 'success',
          summary: 'Status Updated',
          detail: `Patient status changed to "${updated.status}".`,
        });
      },
      error: () => {
        this.updating.set(false);
        // Revert dropdown
        this.selectedStatus.set(this.patient()?.status ?? 'pending');
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to update patient status.',
        });
      },
    });
  }

  goBack(): void {
    void this.router.navigate(['/dashboard']);
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('en-CA', {
      year: 'numeric',
      month: 'long',
      day: '2-digit',
    });
  }

  calcAge(dateOfBirth: string): number {
    const dob = new Date(dateOfBirth);
    const today = new Date();
    let age = today.getFullYear() - dob.getFullYear();
    const monthDiff = today.getMonth() - dob.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
      age--;
    }
    return age;
  }
}
