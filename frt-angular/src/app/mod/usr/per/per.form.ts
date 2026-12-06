import { Component, inject, input, linkedSignal } from '@angular/core';
import { form, FormField, maxLength, required, submit } from '@angular/forms/signals';
import { I18nService } from '../../../cor/i18n/i18n.service';
import type { Person, PersonWrite } from './per.type';

@Component({
  selector: 'app-person-form',
  imports: [FormField],
  template: `
    <form class="space-y-2 text-xs" (submit)="onSubmit($event)">
      <label class="block">{{ i18n.t('per.userId') }}
        <input class="mt-1 h-[25px] w-full rounded border border-input bg-surface px-2" [formField]="personForm.user_id" />
      </label>
      <label class="block">{{ i18n.t('per.firstName') }}
        <input class="mt-1 h-[25px] w-full rounded border border-input bg-surface px-2" [formField]="personForm.first_name" />
      </label>
      <label class="block">{{ i18n.t('per.lastName') }}
        <input class="mt-1 h-[25px] w-full rounded border border-input bg-surface px-2" [formField]="personForm.last_name" />
      </label>
      <label class="block">{{ i18n.t('per.phone') }}
        <input class="mt-1 h-[25px] w-full rounded border border-input bg-surface px-2" [formField]="personForm.phone" />
      </label>
      <div class="flex justify-end gap-2">
        <button type="button" class="h-[25px] rounded border border-border px-2" (click)="cancel()()">{{ i18n.t('common.cancel') }}</button>
        <button type="submit" class="h-[25px] rounded bg-primary px-2 text-primary-foreground">{{ i18n.t('common.accept') }}</button>
      </div>
    </form>
  `,
})
export class PersonForm {
  readonly i18n = inject(I18nService);
  readonly row = input<Person | null>(null);
  readonly save = input.required<(payload: PersonWrite) => void>();
  readonly cancel = input.required<() => void>();
  private readonly model = linkedSignal(() => ({
    user_id: this.row()?.user_id ?? '',
    first_name: this.row()?.first_name ?? '',
    last_name: this.row()?.last_name ?? '',
    phone: this.row()?.phone ?? '',
  }));
  readonly personForm = form(this.model, (path) => {
    required(path.user_id);
    required(path.first_name);
    maxLength(path.first_name, 80);
    required(path.last_name);
    maxLength(path.last_name, 80);
    maxLength(path.phone, 30);
  });

  onSubmit(event: Event): void {
    event.preventDefault();
    void submit(this.personForm).then((ok) => {
      if (!ok) return;
      const value = this.model();
      this.save()({
        user_id: value.user_id.trim(),
        first_name: value.first_name.trim(),
        last_name: value.last_name.trim(),
        phone: value.phone.trim() ? value.phone.trim() : null,
      });
    });
  }
}
