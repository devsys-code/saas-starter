import { Component, computed, input } from '@angular/core';

export type TrafficStatus = 'red' | 'yellow' | 'green';

const STATUS_DOT: Record<TrafficStatus, string> = {
  red: 'bg-red-500',
  yellow: 'bg-amber-500',
  green: 'bg-emerald-500',
};

@Component({
  selector: 'app-status-badge',
  templateUrl: './status-badge.html',
  styleUrl: './status-badge.css',
})
export class StatusBadge {
  readonly status = input.required<TrafficStatus>();
  readonly label = input.required<string>();
  protected readonly dotClass = computed(() => STATUS_DOT[this.status()]);
}
