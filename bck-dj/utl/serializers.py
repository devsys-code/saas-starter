from rest_framework import serializers


class BaseSerializer(serializers.ModelSerializer):
  action_fields: dict[str, list[str]] = {}
  read_only_actions = {'list', 'detail'}

  def __init__(self, *args, **kwargs):
    action = kwargs.pop('action', None)
    super().__init__(*args, **kwargs)
    if action and action in self.action_fields:
      allowed = set(self.action_fields[action])
      for field_name in list(self.fields):
        if field_name not in allowed:
          self.fields.pop(field_name)
    if action in self.read_only_actions:
      for field in self.fields.values():
        field.read_only = True

  @classmethod
  def for_action(cls, action: str):
    return type(f'{cls.__name__}_{action}', (cls,), {'_bound_action': action})

  @classmethod
  def as_list(cls):
    return cls.for_action('list')

  @classmethod
  def as_detail(cls):
    return cls.for_action('detail')

  @classmethod
  def as_create(cls):
    return cls.for_action('create')

  @classmethod
  def as_update(cls):
    return cls.for_action('update')

  @classmethod
  def as_delete(cls):
    return cls.for_action('delete')

  @classmethod
  def as_restore(cls):
    return cls.for_action('restore')

  def get_fields(self):
    fields = super().get_fields()
    bound_action = getattr(self, '_bound_action', None)
    if bound_action and bound_action in self.action_fields:
      allowed = set(self.action_fields[bound_action])
      fields = {name: field for name, field in fields.items() if name in allowed}
    if bound_action in self.read_only_actions:
      for field in fields.values():
        field.read_only = True
    return fields

  def to_internal_value(self, data):
    if isinstance(data, dict):
      unknown = set(data.keys()) - set(self.fields.keys())
      if unknown:
        raise serializers.ValidationError({key: ['Unknown field.'] for key in sorted(unknown)})
      for key, value in data.items():
        if key in self.fields and isinstance(self.fields[key], serializers.CharField) and value is not None:
          if not isinstance(value, str):
            raise serializers.ValidationError({key: ['Must be a string.']})
          if '\x00' in value:
            raise serializers.ValidationError({key: ['NUL characters are not allowed.']})
    return super().to_internal_value(data)
