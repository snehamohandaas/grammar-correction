"""URL routing for CorrectionAPP."""

from django.urls import path

from . import views

urlpatterns = [
    path("grammar_correction/", views.grammar_correction, name="grammar-correction"),
    path("health/", views.health, name="health"),
]
