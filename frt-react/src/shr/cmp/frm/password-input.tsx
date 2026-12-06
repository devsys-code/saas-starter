import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import { useI18n } from '../../../cor/i18n/i18n.context.tsx';
import { Icon } from '../uix/icon.tsx';
import { Input, type InputProps } from './input.tsx';

export type PasswordInputProps = Omit<InputProps, 'type' | 'rightIcon'>;

export const PasswordInput = (props: PasswordInputProps) => {
  const { t } = useI18n();
  const [visible, setVisible] = useState(false);
  const toggleLabel = visible ? t('auth.hidePassword') : t('auth.showPassword');

  return (
    <Input
      {...props}
      type={visible ? 'text' : 'password'}
      rightIcon={
        <button
          type="button"
          onClick={() => setVisible((open) => !open)}
          title={toggleLabel}
          aria-label={toggleLabel}
          aria-pressed={visible}
          className="inline-flex items-center justify-center rounded-sm bg-transparent p-0 text-muted-foreground hover:text-foreground cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Icon icon={visible ? EyeOff : Eye} size={15} />
        </button>
      }
    />
  );
};
