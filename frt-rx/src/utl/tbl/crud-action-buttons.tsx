import { IconButton } from '../uix/icon.tsx';

export interface CrudActionButtonsProps {
  isActive: boolean;
  onDetail: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onRestore: () => void;
  detailLabel: string;
  editLabel: string;
  deleteLabel: string;
  restoreLabel: string;
}

export function CrudActionButtons({
  isActive,
  onDetail,
  onEdit,
  onDelete,
  onRestore,
  detailLabel,
  editLabel,
  deleteLabel,
  restoreLabel,
}: CrudActionButtonsProps) {
  return (
    <div className="inline-flex items-center justify-center gap-0.5 whitespace-nowrap">
      <IconButton name="eye" label={detailLabel} size={14} variant="info" onClick={onDetail} />

      {isActive ? (
        <>
          <IconButton name="edit" label={editLabel} size={14} variant="warning" onClick={onEdit} />
          <IconButton name="trash" label={deleteLabel} size={14} variant="danger" onClick={onDelete} />
        </>
      ) : (
        <IconButton name="restore" label={restoreLabel} size={14} variant="success" onClick={onRestore} />
      )}
    </div>
  );
}
