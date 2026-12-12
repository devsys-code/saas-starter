import { describe, expect, it } from 'vitest';
import { validateTaskFormPayload } from './tsk.form.util.ts';

describe('validateTaskFormPayload', () => {
  it('rejects empty or whitespace-only title', () => {
    const res = validateTaskFormPayload({ title: '   ', description: '', status: 'yellow' }, null);
    expect(res).toEqual({ ok: false, field: 'title', errorKey: 'task.validation.titleRequired' });
  });

  it('rejects title longer than 200 characters', () => {
    const res = validateTaskFormPayload(
      { title: 'a'.repeat(201), description: '', status: 'yellow' },
      null,
    );
    expect(res).toEqual({ ok: false, field: 'title', errorKey: 'task.validation.titleRequired' });
  });

  it('rejects description longer than 2000 characters', () => {
    const res = validateTaskFormPayload(
      { title: 'Valid', description: 'b'.repeat(2001), status: 'yellow' },
      null,
    );
    expect(res).toEqual({
      ok: false,
      field: 'description',
      errorKey: 'task.validation.descriptionMax',
    });
  });

  it('returns only changed fields and null for cleared description when editing', () => {
    const res = validateTaskFormPayload(
      { title: 'Old', description: '   ', status: 'green' },
      { id: '1', title: 'Old', description: 'Something', status: 'yellow' },
    );
    expect(res).toEqual({
      ok: true,
      payload: { description: null, status: 'green' },
    });
  });
});
