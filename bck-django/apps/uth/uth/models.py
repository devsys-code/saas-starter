from django.db import models


class RefreshTokenRecord(models.Model):
    id = models.CharField(primary_key=True, max_length=64)
    family_id = models.CharField(max_length=64)
    user = models.ForeignKey('usr.User', on_delete=models.CASCADE, related_name='refresh_tokens')
    claims = models.JSONField(null=True, blank=True)
    created_at = models.DateTimeField()
    expires_at = models.DateTimeField()
    family_expires_at = models.DateTimeField()
    used_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = 'refresh_token'
        indexes = [
            models.Index(fields=['family_id']),
            models.Index(fields=['user']),
            models.Index(fields=['family_expires_at']),
        ]


class RefreshTokenFamilyRevoked(models.Model):
    family_id = models.CharField(primary_key=True, max_length=64)
    family_expires_at = models.DateTimeField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'refresh_token_family_revoked'
        indexes = [
            models.Index(fields=['family_expires_at']),
        ]
