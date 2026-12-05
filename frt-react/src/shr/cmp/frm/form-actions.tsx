import { useI18n } from '../../../cor/i18n/i18n.context.tsx';
import { Button } from './button.tsx';

export interface FormActionsProps {
  onCancel: () => void;
  submitLabel?: string;
  cancelLabel?: string;
  isSubmitting?: boolean;
  disabled?: boolean;
}

export const FormActions = ({
  onCancel,
  submitLabel,
  cancelLabel,
  isSubmitting = false,
  disabled = false,
}: FormActionsProps) => {
  const { t } = useI18n();
  return (
    <div className="mt-2.5 flex items-center justify-end gap-2 border-t border-border pt-2.5">
      <Button type="submit" isLoading={isSubmitting} disabled={disabled}>
        {submitLabel ?? t('common.accept')}
      </Button>
      <Button variant="danger" onClick={onCancel} disabled={isSubmitting}>
        {cancelLabel ?? t('common.cancel')}
      </Button>
    </div>
  );
};
