import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TagModule } from 'primeng/tag';
import { PatientStatus } from '../../../models/patient.model';

type TagSeverity = 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [CommonModule, TagModule],
  template: `
    <p-tag
      [value]="status | titlecase"
      [severity]="getSeverity(status)"
      [rounded]="true"
    ></p-tag>
  `,
})
export class StatusBadgeComponent {
  @Input({ required: true }) status!: PatientStatus;

  getSeverity(status: PatientStatus): TagSeverity {
    const map: Record<PatientStatus, TagSeverity> = {
      active: 'success',
      pending: 'warn',
      inactive: 'danger',
    };
    return map[status];
  }
}
