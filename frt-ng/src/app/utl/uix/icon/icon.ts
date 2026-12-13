import { Component, computed, inject, input } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { ICON_SVG } from './icon-data';

export type IconName =
  | 'alert'
  | 'archive'
  | 'arrowDown'
  | 'arrowUp'
  | 'calendar'
  | 'check'
  | 'chevronDown'
  | 'chevronLeft'
  | 'chevronRight'
  | 'chevronsLeft'
  | 'chevronsRight'
  | 'sort'
  | 'chevronUp'
  | 'download'
  | 'eye'
  | 'eyeOff'
  | 'file'
  | 'fileCode'
  | 'fileSpreadsheet'
  | 'fileText'
  | 'filter'
  | 'info'
  | 'keyRound'
  | 'languages'
  | 'layers'
  | 'dashboard'
  | 'listChecks'
  | 'tasks'
  | 'logIn'
  | 'logOut'
  | 'maximize'
  | 'menu'
  | 'minimize'
  | 'moon'
  | 'edit'
  | 'plus'
  | 'refresh'
  | 'restore'
  | 'search'
  | 'sun'
  | 'toggleLeft'
  | 'toggleRight'
  | 'trash'
  | 'tenant'
  | 'user'
  | 'userPlus'
  | 'users'
  | 'close';

@Component({
  selector: 'app-icon',
  templateUrl: './icon.html',
})
export class Icon {
  private readonly sanitizer = inject(DomSanitizer);

  readonly name = input.required<IconName>();
  readonly size = input(14);
  readonly strokeWidth = input(1.75);
  readonly spin = input(false);
  readonly extraClass = input('');

  protected readonly svg = computed(() =>
    this.sanitizer.bypassSecurityTrustHtml(ICON_SVG[this.name()] ?? ICON_SVG['info']),
  );
}
