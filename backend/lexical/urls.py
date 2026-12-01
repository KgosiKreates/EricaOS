from django.urls import path
from .views import LookupWordView, WordSave, WordDelete

urlpatterns = [
    path("lookup/<str:word>/", LookupWordView.as_view()),
    path("save/", WordSave.as_view()),
    path("unsave/", WordDelete.as_view()),
    path('<int:pk>/del/', WordDelete.as_view())
]