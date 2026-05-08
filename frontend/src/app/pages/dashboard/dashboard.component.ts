import { Component, OnInit, signal, computed, inject, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil, debounceTime, distinctUntilChanged } from 'rxjs';

import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { DropdownModule } from 'primeng/dropdown';
import { ChartModule } from 'primeng/chart';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { PaginatorModule } from 'primeng/paginator';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';

import { PatientService } from '../../shared/services/patient.service';
import { SpinnerComponent } from '../../shared/components/spinner/spinner.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { Patient, DashboardStats, PatientStatus } from '../../models/patient.model';

interface SelectOption {
  label: string;
  value: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    CardModule,
    TableModule,
    ButtonModule,
    InputTextModule,
    DropdownModule,
    ChartModule,
    TagModule,
    ToastModule,
    PaginatorModule,
    IconFieldModule,
    InputIconModule,
    SpinnerComponent,
    StatusBadgeComponent,
  ],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
})
export class DashboardComponent implements OnInit, OnDestroy {
  private readonly patientService = inject(PatientService);
  private readonly messageService = inject(MessageService);
  private readonly router = inject(Router);
  private readonly destroy$ = new Subject<void>();
  private readonly searchSubject = new Subject<string>();

  // ─── State ────────────────────────────────────────────────────────────────
  readonly loading = signal(false);
  readonly patients = signal<Patient[]>([]);
  readonly stats = signal<DashboardStats>({ total: 0, active: 0, pending: 0, inactive: 0 });
  readonly totalRecords = signal(0);
  readonly currentPage = signal(1);
  readonly pageSize = signal(10);
  readonly searchTerm = signal('');
  readonly selectedStatus = signal<PatientStatus | ''>('');

  readonly chartData = computed(() => {
    const s = this.stats();
    return {
      labels: ['Active', 'Pending', 'Inactive'],
      datasets: [
        {
          data: [s.active, s.pending, s.inactive],
          backgroundColor: ['#22c55e', '#f59e0b', '#ef4444'],
          hoverBackgroundColor: ['#16a34a', '#d97706', '#dc2626'],
          borderWidth: 0,
        },
      ],
    };
  });

  readonly chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: { padding: 20, font: { size: 13 } },
      },
    },
  };

  readonly statusOptions: SelectOption[] = [
    { label: 'All Statuses', value: '' },
    { label: 'Active', value: 'active' },
    { label: 'Pending', value: 'pending' },
    { label: 'Inactive', value: 'inactive' },
  ];

  readonly pageSizeOptions = [
    { label: '5 / page', value: 5 },
    { label: '10 / page', value: 10 },
    { label: '25 / page', value: 25 },
  ];

  searchInput = '';
  statusFilter = '';
  pageSizeSelection = 10;

  ngOnInit(): void {
    this.loadStats();
    this.loadPatients();

    // Debounce search
    this.searchSubject
      .pipe(debounceTime(400), distinctUntilChanged(), takeUntil(this.destroy$))
      .subscribe((term) => {
        this.searchTerm.set(term);
        this.currentPage.set(1);
        this.loadPatients();
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadStats(): void {
    this.patientService
      .getStats()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (s) => this.stats.set(s),
        error: () =>
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Failed to load statistics',
          }),
      });
  }

  loadPatients(): void {
    this.loading.set(true);
    this.patientService
      .getPatients({
        search: this.searchTerm(),
        status: this.selectedStatus() as PatientStatus | undefined,
        page: this.currentPage(),
        pageSize: this.pageSize(),
      })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.patients.set(res.data);
          this.totalRecords.set(res.total);
          this.loading.set(false);
        },
        error: () => {
          this.loading.set(false);
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Failed to load patients',
          });
        },
      });
  }

  onSearchChange(value: string): void {
    this.searchSubject.next(value);
  }

  onStatusChange(value: string): void {
    this.selectedStatus.set(value as PatientStatus | '');
    this.currentPage.set(1);
    this.loadPatients();
  }

  onPageChange(event: { first?: number; rows?: number }): void {
    this.currentPage.set(Math.floor((event.first ?? 0) / (event.rows ?? 10)) + 1);
    this.pageSize.set(event.rows ?? 10);
    this.loadPatients();
  }

  onPageSizeChange(value: number): void {
    this.pageSize.set(value);
    this.currentPage.set(1);
    this.loadPatients();
  }

  navigateToAdd(): void {
    void this.router.navigate(['/patients/new']);
  }

  navigateToDetail(id: string): void {
    void this.router.navigate(['/patients', id]);
  }

  getFullName(patient: Patient): string {
    return `${patient.firstName} ${patient.lastName}`;
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('en-CA', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
    });
  }
}
