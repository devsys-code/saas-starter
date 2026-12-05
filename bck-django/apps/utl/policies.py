from rest_framework.permissions import BasePermission


class AppPermission(BasePermission):
    """Políticas: tenant (superadmin) > admin > member > viewer. Sin política, denegado."""

    def has_permission(self, request, view) -> bool:
        user = request.user
        if not user or not getattr(user, 'is_authenticated', False):
            return False
        role = getattr(user, 'role', None)
        policies = getattr(view, 'policies', {})
        action = getattr(view, 'action', None)
        policy = policies.get(action)
        if policy is None:
            return False
        if role == 'tenant':
            return True
        if policy == 'tenantOnly':
            return False
        if policy == 'adminOnly':
            return role == 'admin'
        if policy == 'write':
            return role in ('admin', 'member')
        if policy == 'read':
            return role in ('admin', 'member', 'viewer')
        return False


class TenantOnlyPermission(BasePermission):
    def has_permission(self, request, view) -> bool:
        user = request.user
        return bool(user and getattr(user, 'is_authenticated', False) and getattr(user, 'role', None) == 'tenant')
