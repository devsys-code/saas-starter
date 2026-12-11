import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Title } from '../../../utl/lyt/title/title';
import { Card } from '../../../utl/uix/card/card';
import { Icon } from '../../../utl/uix/icon/icon';

@Component({
  selector: 'app-dsh-page',
  imports: [RouterLink, Title, Card, Icon],
  host: {
    class: 'flex min-h-0 flex-1 flex-col gap-1',
  },
  templateUrl: './dsh-page.html',
  styleUrl: './dsh-page.css',
})
export class DshPage {}
