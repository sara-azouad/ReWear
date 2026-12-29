import { Component, EventEmitter, OnInit, Output, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { finalize } from 'rxjs/operators';
import { ReportsService } from '../../services/reports.service';

// Report management, shown in the Reports tab of the admin dashboard
@Component({
  selector: 'app-admin-reports',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-reports.html',
  styleUrl: '../admin-dashboard/admin-dashboard.css'
})
export class AdminReports implements OnInit {

  // Lets the dashboard refresh its counters
  @Output() changed = new EventEmitter<void>();

  reports: any[] = [];
  loading = false;
  updatingId: number | null = null;
  errorMessage = '';

  constructor(
    private reportsService: ReportsService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.loadReports();
  }

  loadReports(): void {
    this.loading = true;
    this.errorMessage = '';

    this.reportsService.getReports()
      .pipe(finalize(() => {
        this.loading = false;
        this.cdr.detectChanges();
      }))
      .subscribe({
        next: (data: any) => {
          this.reports = Array.isArray(data) ? data : [];
        },
        error: (error: unknown) => {
          console.error('Reports loading error:', error);
          this.errorMessage = 'Unable to load reports.';
        }
      });
  }

  updateStatus(report: any, status: string): void {
    if (this.updatingId !== null) return;

    this.updatingId = report.id;
    this.errorMessage = '';

    this.reportsService.updateStatus(report.id, status)
      .pipe(finalize(() => {
        this.updatingId = null;
        this.cdr.detectChanges();
      }))
      .subscribe({
        next: () => {
          report.status = status;
          this.changed.emit();
        },
        error: (error: any) => {
          this.errorMessage = error.error?.message || 'Unable to update this report.';
        }
      });
  }

  statusClass(status: string): string {
    // "Resolved" uses the same green badge as "Delivered".
    return status === 'Resolved' ? 'status-delivered' : 'status-' + String(status || '').toLowerCase();
  }
}
