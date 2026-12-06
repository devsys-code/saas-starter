import { Injectable } from '@angular/core';
import { CrudApi } from '../../../shr/api/crud-api';
import type { Person, PersonWrite } from './per.type';

@Injectable({ providedIn: 'root' })
export class PersonService extends CrudApi<Person, PersonWrite, Partial<PersonWrite>> {
  constructor() {
    super('person');
  }
}
