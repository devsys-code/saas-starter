import type { ExportColumn, ExportPayload } from '../../../cor/export.ts';
import { createCrudQueries } from '../../../utl/fnc/crud.query.ts';
import { BaseCrudService } from '../../../utl/fnc/crud.service.ts';
import type { Person, PersonFilter, PersonFormPayload } from './per.type.ts';

const PERSON_EXPORT_COLUMNS: ExportColumn<Person>[] = [
  { key: 'id', header: 'id' },
  { key: 'user_id', header: 'user_id' },
  { key: 'user_tenant_id', header: 'user_tenant_id' },
  { key: 'user_email', header: 'user_email' },
  { key: 'user_role', header: 'user_role' },
  { key: 'user_is_active', header: 'user_is_active' },
  { key: 'first_name', header: 'first_name' },
  { key: 'last_name', header: 'last_name' },
  { key: 'phone', header: 'phone' },
  { key: 'is_active', header: 'is_active' },
  { key: 'created_at', header: 'created_at' },
  { key: 'updated_at', header: 'updated_at' },
  { key: 'deleted_at', header: 'deleted_at' },
];

export class PersonService extends BaseCrudService<Person, PersonFilter> {
  constructor() {
    super('/person');
  }

  listPerson = (params: PersonFilter, signal?: AbortSignal) => this.list(params, signal);

  detailPerson = (id: string, isActive = true, signal?: AbortSignal) => this.detail(id, isActive, signal);

  createPerson = (dto: PersonFormPayload) => this.create(dto as Partial<Person>);

  updatePerson = (id: string, dto: PersonFormPayload) => this.update(id, dto as Partial<Person>);

  deletePerson = (id: string) => this.delete(id);

  restorePerson = (id: string) => this.restore(id);

  exportPersons = (
    params: PersonFilter,
    payload: ExportPayload,
    emptyMessage: string,
    limitMessage?: (max: number, total: number) => string,
  ) =>
    this.exportAll(
      params,
      payload,
      PERSON_EXPORT_COLUMNS,
      { rootNodeName: 'persons', itemNodeName: 'person' },
      'persons',
      emptyMessage,
      limitMessage,
    );
}

export const personService = new PersonService();
export const personQueries = createCrudQueries('persons', personService);
