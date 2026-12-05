import { useState, type FormEvent } from 'react';
import { useI18n } from '../../../../cor/i18n/i18n.context.tsx';
import {
  APP_POLICY,
  hasAllowedRole,
  type SafeUser,
} from '../../../../cor/ser/auth.ts';
import { normalizeApiError } from '../../../../cor/ser/http.ts';
import { userService } from '../../../../mod/usr/usr/usr.service.ts';
import { Button } from '../../frm/button.tsx';
import { FormActions } from '../../frm/form-actions.tsx';
import { PasswordInput } from '../../frm/password-input.tsx';
import { Badge } from '../../uix/badge.tsx';
import { DetailField } from '../../uix/detail-field.tsx';
import { DetailList } from '../../uix/detail-list.tsx';
import { MetadataBox } from '../../uix/metadata-box.tsx';
import { FormModal } from '../../uix/modal.tsx';

interface AccountInfoModalProps {
  open: boolean;
  user: SafeUser;
  onClose: () => void;
}

export const AccountInfoModal = ({ open, user, onClose }: AccountInfoModalProps) => {
  const { t } = useI18n();

  return (
    <FormModal isOpen={open} title={t('auth.accountInfoTitle')} onClose={onClose}>
      <DetailList>
        <DetailField label={t('usr.email')} value={user.email} />
        <DetailField
          label={t('auth.role')}
          value={
            <Badge variant="primary" className="capitalize">
              {user.role}
            </Badge>
          }
        />
        <DetailField label={t('auth.tenantId')} value={user.tenant_id} mono fullWidth />
      </DetailList>
      <MetadataBox record={user} />
      <div className="flex justify-end pt-3 mt-3 border-t border-border">
        <Button variant="secondary" onClick={onClose}>
          {t('common.close')}
        </Button>
      </div>
    </FormModal>
  );
};

interface ChangePasswordModalProps {
  open: boolean;
  user: SafeUser;
  onClose: () => void;
}

export const ChangePasswordModal = ({ open, user, onClose }: ChangePasswordModalProps) => {
  const { t } = useI18n();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [saving, setSaving] = useState(false);

  const canChange = hasAllowedRole(user.role, APP_POLICY.adminOnly);

  const handleClose = () => {
    setPassword('');
    setConfirm('');
    setError(null);
    setSuccess(false);
    onClose();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!canChange) {
      setError(t('auth.passwordNoPermission'));
      return;
    }
    if (password.length < 8) {
      setError(t('auth.passwordMinLength'));
      return;
    }
    if (password !== confirm) {
      setError(t('auth.passwordMismatch'));
      return;
    }

    setSaving(true);
    try {
      await userService.update(user.id, { password });
      setSaving(false);
      setSuccess(true);
      setPassword('');
      setConfirm('');
    } catch (err: unknown) {
      setError(normalizeApiError(err).message);
      setSaving(false);
    }
  };

  return (
    <FormModal isOpen={open} title={t('auth.changePasswordTitle')} error={error} onClose={handleClose}>
      {success ? (
        <div className="space-y-3">
          <p className="p-2.5 rounded-md bg-success/10 text-success text-xs border border-success/30">
            {t('auth.passwordUpdated')}
          </p>
          <div className="flex justify-end">
            <Button onClick={handleClose}>{t('common.accept')}</Button>
          </div>
        </div>
      ) : (
        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-2">
          {!canChange ? (
            <p className="p-2.5 rounded-md bg-secondary text-muted-foreground text-xs border border-border">
              {t('auth.passwordReadonlyNotice', { role: user.role })}
            </p>
          ) : null}
          <PasswordInput
            label={t('auth.newPassword')}
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={100}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={t('auth.min8Chars')}
          />
          <PasswordInput
            label={t('auth.confirmPassword')}
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={100}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder={t('auth.repeatPassword')}
          />
          <FormActions isSubmitting={saving} onCancel={handleClose} />
        </form>
      )}
    </FormModal>
  );
};
