import { useState, type FormEvent } from 'react';
import { useI18n } from '../../../cor/i18n/i18n.context.tsx';
import { FormActions } from '../../../shr/cmp/frm/form-actions.tsx';
import { Input } from '../../../shr/cmp/frm/input.tsx';
import { SelectFilter } from '../../../shr/cmp/frm/select-filter.tsx';
import { userService } from '../usr/usr.service.ts';
import type { UserRecord } from '../usr/usr.type.ts';
import type { CreatePersonDto, Person, UpdatePersonDto } from './per.type.ts';

export interface PersonFormProps {
  initialData: Person | null;
  onSubmitCreate: (payload: CreatePersonDto) => Promise<void>;
  onSubmitUpdate: (id: string, payload: UpdatePersonDto) => Promise<void>;
  onCancel: () => void;
  isSubmitting: boolean;
}

export const PersonForm = ({
  initialData,
  onSubmitCreate,
  onSubmitUpdate,
  onCancel,
  isSubmitting,
}: PersonFormProps) => {
  const { t } = useI18n();
  const [userId, setUserId] = useState<string | null>(initialData?.user_id ?? null);
  const [firstName, setFirstName] = useState(initialData?.first_name ?? '');
  const [lastName, setLastName] = useState(initialData?.last_name ?? '');
  const [phone, setPhone] = useState(initialData?.phone ?? '');
  const [userError, setUserError] = useState<string | undefined>();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!userId) {
      setUserError(t('per.userRequired'));
      return;
    }
    setUserError(undefined);

    const trimmedPhone = phone.trim();
    const payload: CreatePersonDto = {
      user_id: userId,
      first_name: firstName.trim(),
      last_name: lastName.trim(),
      phone: trimmedPhone ? trimmedPhone : null,
    };

    if (initialData) {
      await onSubmitUpdate(initialData.id, payload);
    } else {
      await onSubmitCreate(payload);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <SelectFilter<UserRecord>
        label={t('per.userRelation')}
        required
        value={userId}
        onChange={(val) => {
          setUserId(val);
          if (val) setUserError(undefined);
        }}
        fetchList={userService.list}
        fetchById={(id, signal) => userService.detail(id, true, signal)}
        getOptionLabel={(u) => u.email}
        getOptionDescription={(u) => u.role}
        placeholder={t('per.selectUser')}
        searchPlaceholder={t('per.searchUser')}
        error={userError}
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Input
          label={t('per.firstName')}
          required
          maxLength={80}
          value={firstName}
          onChange={(e) => setFirstName(e.target.value)}
          placeholder="Ana"
        />

        <Input
          label={t('per.lastName')}
          required
          maxLength={80}
          value={lastName}
          onChange={(e) => setLastName(e.target.value)}
          placeholder="García"
        />
      </div>

      <Input
        label={t('per.phone')}
        maxLength={30}
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        placeholder="+591 70000000"
      />

      <FormActions onCancel={onCancel} isSubmitting={isSubmitting} />
    </form>
  );
};
