import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18n } from '../../../cor/i18n';
import { Title } from '../../../utl/lyt/adm/title/title';
import { Card } from '../../../utl/uix/card/card';
import { Icon } from '../../../utl/uix/icon/icon';

@Component({
  selector: 'app-dsh-page',
  imports: [RouterLink, Title, Card, Icon],
  host: {
    class: 'flex min-h-0 flex-1 flex-col gap-1',
  },
  templateUrl: './dsh-page.html',
})
export class DshPage {
  protected readonly i18n = inject(I18n);
}
