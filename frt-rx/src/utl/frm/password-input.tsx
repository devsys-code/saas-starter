import { useState } from 'react';
import { Icon } from '../uix/icon.tsx';
import { Input, type InputProps } from './input.tsx';

export type PasswordInputProps = Omit<InputProps, 'type'>;

export function PasswordInput({ className = '', ...rest }: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative flex items-center">
      <Input
        {...rest}
        type={visible ? 'text' : 'password'}
        className={`pr-8 ${className}`.trim()}
      />
      <button
        type="button"
        onClick={() => setVisible((prev) => !prev)}
        aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
        aria-pressed={visible}
        className="absolute inset-y-0 right-0 flex cursor-pointer items-center pr-2.5 text-muted-foreground hover:text-foreground focus:outline-none"
      >
        <Icon name={visible ? 'eyeOff' : 'eye'} size={14} />
      </button>
    </div>
  );
}
