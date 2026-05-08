import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
  AbstractControl,
} from '@angular/forms';

import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { DropdownModule } from 'primeng/dropdown';
import { CalendarModule } from 'primeng/calendar';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { DividerModule } from 'primeng/divider';

import { PatientService } from '../../shared/services/patient.service';
import { SpinnerComponent } from '../../shared/components/spinner/spinner.component';
import { CreatePatientDto, PatientStatus } from '../../models/patient.model';

interface SelectOption {
  label: string;
  value: PatientStatus;
}

@Component({
  selector: 'app-patient-form',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    CardModule,
    ButtonModule,
    InputTextModule,
    DropdownModule,
    CalendarModule,
    ToastModule,
    DividerModule,
    SpinnerComponent,
  ],
  templateUrl: './patient-form.component.html',
  styleUrls: ['./patient-form.component.scss'],
})
export class PatientFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly patientService = inject(PatientService);
  private readonly messageService = inject(MessageService);
  private readonly router = inject(Router);

  readonly loading = signal(false);
  readonly submitted = signal(false);

  form!: FormGroup;
  readonly maxDate = new Date();

  readonly statusOptions: SelectOption[] = [
    { label: 'Pending', value: 'pending' },
    { label: 'Active', value: 'active' },
    { label: 'Inactive', value: 'inactive' },
  ];

  ngOnInit(): void {
    this.form = this.fb.group({
      firstName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
      lastName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
      email: ['', [Validators.required, Validators.email]],
      dateOfBirth: [null, [Validators.required, this.pastDateValidator]],
      status: ['pending', [Validators.required]],
    });
  }

  pastDateValidator(control: AbstractControl): Record<string, boolean> | null {
    if (!control.value) return null;
    const date = new Date(control.value as string);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date >= today ? { futureDate: true } : null;
  }

  getControl(name: string): AbstractControl | null {
    return this.form.get(name);
  }

  hasError(name: string, error: string): boolean {
    const control = this.getControl(name);
    return !!(control && (control.dirty || control.touched || this.submitted()) && control.hasError(error));
  }

  isInvalid(name: string): boolean {
    const control = this.getControl(name);
    return !!(control && (control.dirty || control.touched || this.submitted()) && control.invalid);
  }

  onSubmit(): void {
    this.submitted.set(true);

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);

    const raw = this.form.value as {
      firstName: string;
      lastName: string;
      email: string;
      dateOfBirth: Date;
      status: PatientStatus;
    };

    const dto: CreatePatientDto = {
      firstName: raw.firstName.trim(),
      lastName: raw.lastName.trim(),
      email: raw.email.trim().toLowerCase(),
      dateOfBirth: raw.dateOfBirth.toISOString().split('T')[0] ?? '',
      status: raw.status,
    };

    this.patientService.createPatient(dto).subscribe({
      next: () => {
        this.loading.set(false);
        this.messageService.add({
          severity: 'success',
          summary: 'Patient Added',
          detail: `${dto.firstName} ${dto.lastName} has been successfully registered.`,
        });
        setTimeout(() => void this.router.navigate(['/dashboard']), 1200);
      },
      error: (err: { error?: { error?: string } }) => {
        this.loading.set(false);
        const detail = err.error?.error ?? 'Failed to create patient. Please try again.';
        this.messageService.add({ severity: 'error', summary: 'Error', detail });
      },
    });
  }

  goBack(): void {
    void this.router.navigate(['/dashboard']);
  }
}
