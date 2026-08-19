"""Root URL configuration for the Grammar Correction service."""

from django.urls import include, path

urlpatterns = [
    path("grammar_check/", include("CorrectionAPP.urls")),
]
