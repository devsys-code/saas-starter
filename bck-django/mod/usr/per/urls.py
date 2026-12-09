from mod.usr.per.views import (
    PersonCreateView,
    PersonDeleteView,
    PersonDetailView,
    PersonListView,
    PersonRestoreView,
    PersonUpdateView,
)
from utl.urls import crud_paths

urlpatterns = crud_paths(
    "person",
    list_view=PersonListView,
    detail_view=PersonDetailView,
    create_view=PersonCreateView,
    update_view=PersonUpdateView,
    delete_view=PersonDeleteView,
    restore_view=PersonRestoreView,
)
