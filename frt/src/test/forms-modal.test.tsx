import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { PaginatedResult } from '../cor/ser/http.ts';
import { Input } from '../shr/cmp/frm/input.tsx';
import { PasswordInput } from '../shr/cmp/frm/password-input.tsx';
import { SelectFilter } from '../shr/cmp/frm/select-filter.tsx';
import { FormModal } from '../shr/cmp/uix/modal.tsx';

interface OptionItem {
  id: string;
  name: string;
}

describe('Controles accesibles y FormModal', () => {
  it('asocia label, error role="alert" y alterna visibilidad de contraseña', async () => {
    const user = userEvent.setup();

    render(
      <div>
        <Input label="Correo" error="Correo inválido" />
        <PasswordInput label="Clave" />
      </div>,
    );

    const emailInput = screen.getByLabelText('Correo');
    expect(emailInput).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent('Correo inválido');

    const passwordInput = screen.getByLabelText('Clave');
    expect(passwordInput).toHaveAttribute('type', 'password');

    await user.click(screen.getByRole('button', { name: /mostrar contraseña/i }));
    expect(passwordInput).toHaveAttribute('type', 'text');
  });

  it('renderiza ErrorAlert dentro de FormModal con aria-labelledby', () => {
    render(
      <FormModal
        isOpen
        onClose={vi.fn()}
        title="Crear registro"
        error={{ statusCode: 400, message: 'Campo requerido', messages: ['Campo requerido'] }}
      >
        <p>Contenido del diálogo</p>
      </FormModal>,
    );

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-labelledby');
    expect(dialog).toContainElement(screen.getByRole('alert'));
    expect(screen.getByRole('alert')).toHaveTextContent('Campo requerido');
  });

  it('SelectFilter busca de forma asíncrona y selecciona una opción', async () => {
    const user = userEvent.setup();
    const fetchList = vi.fn(
      async (params: { page: number; size: number; search?: string }): Promise<PaginatedResult<OptionItem>> => {
        const all: OptionItem[] = [
          { id: '1', name: 'Acme Corp' },
          { id: '2', name: 'Beta Labs' },
        ];
        const filtered = params.search
          ? all.filter((i) => i.name.toLowerCase().includes(params.search!.toLowerCase()))
          : all;
        return {
          count: filtered.length,
          page: params.page,
          size: params.size,
          next: null,
          previous: null,
          first: 1,
          last: 1,
          results: filtered,
        };
      },
    );

    const Harness = () => {
      const [val, setVal] = useState<string | null>(null);
      return (
        <SelectFilter<OptionItem>
          label="Organización"
          value={val}
          onChange={setVal}
          fetchList={fetchList}
          getOptionLabel={(item) => item.name}
        />
      );
    };

    render(<Harness />);

    await user.click(screen.getByRole('combobox', { name: /organización/i }));

    expect(await screen.findByRole('option', { name: 'Acme Corp' })).toBeInTheDocument();
    await user.type(screen.getByRole('combobox', { name: /organización/i }), 'Beta');

    await waitFor(() => {
      expect(screen.queryByRole('option', { name: 'Acme Corp' })).not.toBeInTheDocument();
      expect(screen.getByRole('option', { name: 'Beta Labs' })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('option', { name: 'Beta Labs' }));
    expect(screen.getByRole('combobox', { name: /organización/i })).toHaveTextContent('Beta Labs');
  });
});
