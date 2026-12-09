from mod.tnt.pay.views import (
    PaymentCreateView,
    PaymentDeleteView,
    PaymentDetailView,
    PaymentListView,
    PaymentRestoreView,
    PaymentUpdateView,
)
from utl.urls import crud_paths

urlpatterns = crud_paths(
    "payment",
    list_view=PaymentListView,
    detail_view=PaymentDetailView,
    create_view=PaymentCreateView,
    update_view=PaymentUpdateView,
    delete_view=PaymentDeleteView,
    restore_view=PaymentRestoreView,
)
