from django.urls import path
from .views import LookupWordView, WordSave, WordDelete, SavedLexicon, WordoftheDay

urlpatterns = [
    path("lookup/<str:word>/", LookupWordView.as_view()),
    path("save/", WordSave.as_view()),
    path("saved/", SavedLexicon.as_view()),
    path("unsave/", WordDelete.as_view()),
    path("wordoftheday/", WordoftheDay.as_view()),
    path('<int:pk>/del/', WordDelete.as_view())
]