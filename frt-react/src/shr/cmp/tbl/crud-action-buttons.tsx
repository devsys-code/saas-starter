import { Eye, Pencil, RotateCcw, Trash2 } from 'lucide-react';
import { useI18n } from '../../../cor/i18n/i18n.context.tsx';
import { IconButton } from '../uix/icon.tsx';

export interface CrudActionButtonsProps {
  onDetail: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onRestore?: () => void;
  isActive: boolean;
  canWrite: boolean;
  canDelete: boolean;
  canRestore: boolean;
  recordLabel?: string;
}

export const CrudActionButtons = ({
  onDetail,
  onEdit,
  onDelete,
  onRestore,
  isActive,
  canWrite,
  canDelete,
  canRestore,
  recordLabel,
}: CrudActionButtonsProps) => {
  const { t } = useI18n();
  const suffix = recordLabel ? ` ${recordLabel}` : '';
  return (
    <div className="inline-flex items-center justify-center gap-2">
      <IconButton
        icon={Eye}
        label={`${t('common.detail')}${suffix}`}
        variant="info"
        size={13}
        onClick={onDetail}
      />

      {isActive && canWrite && onEdit ? (
        <IconButton
          icon={Pencil}
          label={`${t('common.edit')}${suffix}`}
          variant="warning"
          size={13}
          onClick={onEdit}
        />
      ) : null}

      {isActive && canDelete && onDelete ? (
        <IconButton
          icon={Trash2}
          label={`${t('common.delete')}${suffix}`}
          variant="danger"
          size={13}
          onClick={onDelete}
        />
      ) : null}

      {!isActive && canRestore && onRestore ? (
        <IconButton
          icon={RotateCcw}
          label={`${t('common.restore')}${suffix}`}
          variant="success"
          size={13}
          onClick={onRestore}
        />
      ) : null}
    </div>
  );
};
