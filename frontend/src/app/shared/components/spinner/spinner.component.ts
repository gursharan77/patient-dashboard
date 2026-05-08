import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProgressSpinnerModule } from 'primeng/progressspinner';

@Component({
  selector: 'app-spinner',
  standalone: true,
  imports: [CommonModule, ProgressSpinnerModule],
  template: `
    @if (visible) {
      <div class="spinner-overlay">
        <p-progressSpinner
          strokeWidth="4"
          animationDuration=".8s"
          styleClass="spinner-icon"
        ></p-progressSpinner>
      </div>
    }
  `,
  styles: [`
    .spinner-overlay {
      position: fixed;
      inset: 0;
      background: rgba(255, 255, 255, 0.75);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 9999;
      backdrop-filter: blur(2px);
    }
    :host ::ng-deep .spinner-icon {
      width: 60px;
      height: 60px;
    }
  `],
})
export class SpinnerComponent {
  @Input() visible = false;
}
