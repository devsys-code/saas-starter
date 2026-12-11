import { Button } from './button.tsx';

export interface FormActionsProps {
  onCancel: () => void;
  cancelLabel: string;
  submitLabel: string;
  submitting?: boolean;
}

export function FormActions({
  onCancel,
  cancelLabel,
  submitLabel,
  submitting = false,
}: FormActionsProps) {
  return (
    <div className="mt-2.5 flex items-center justify-end gap-2 border-t border-border pt-2.5">
      <Button type="submit" variant="primary" disabled={submitting}>
        {submitLabel}
      </Button>
      <Button variant="danger" onClick={onCancel} disabled={submitting}>
        {cancelLabel}
      </Button>
    </div>
  );
}
