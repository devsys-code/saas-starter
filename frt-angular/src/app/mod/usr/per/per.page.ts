import { Component, computed, inject, viewChild } from '@angular/core';
import { I18nService } from '../../../cor/i18n/i18n.service';
import { AuthService } from '../../../cor/ser/auth.service';
import { APP_POLICY, hasAllowedRole } from '../../../cor/ser/models';
import { CrudModulePage } from '../../../shr/cmp/crud-module-page';
import { createCrudTable } from '../../../shr/tbl/crud-table';
import { PersonDetail } from './per.detail';
import { PersonForm } from './per.form';
import { personColumns } from './per.list';
import { PersonService } from './per.service';
import type { Person, PersonWrite } from './per.type';

@Component({
  selector: 'app-person-page',
  imports: [CrudModulePage, PersonForm, PersonDetail],
  template: `
    <app-crud-module-page
      [title]="i18n.t('per.title')"
      [entityName]="i18n.t('per.entity')"
      [columns]="columns()"
      [table]="table"
      [service]="service"
      [canWrite]="canWrite()"
      [canDelete]="canAdmin()"
      [formTemplate]="form"
      [detailTemplate]="detail"
    />
    <ng-template #form let-row let-save="save">
      <app-person-form [row]="row" [save]="save" [cancel]="close" />
    </ng-template>
    <ng-template #detail let-row>
      <app-person-detail [row]="row" />
    </ng-template>
  `,
})
export class PersonPage {
  readonly i18n = inject(I18nService);
  private readonly auth = inject(AuthService);
  readonly service = inject(PersonService);
  readonly table = createCrudTable<Person, PersonWrite, Partial<PersonWrite>>(this.service);
  readonly columns = computed(() => personColumns(this.i18n));
  readonly canWrite = computed(() => hasAllowedRole(this.auth.user()?.role, APP_POLICY.write));
  readonly canAdmin = computed(() => hasAllowedRole(this.auth.user()?.role, APP_POLICY.adminOnly));
  private readonly page = viewChild(CrudModulePage);
  readonly close = (): void => this.page()?.close();
}
