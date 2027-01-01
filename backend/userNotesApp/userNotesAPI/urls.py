
from django.urls import path
from .views import (
    CsrfTokenView, LoginView, SessionView, SignupCodeView,
    VerifySignupView, UserDetailsView, NoteView, UserNoteView, ProfileView,
)
from rest_framework import routers

router = routers.DefaultRouter()
# router.register('userdetails', UserDetailsView, basename='userdetails')
router.register('notes', UserNoteView, basename='notes')

urlpatterns = [
    path('csrf/', CsrfTokenView.as_view(), name='csrf'),
    path('login/', LoginView.as_view(), name='login'),
    path('session/', SessionView.as_view(), name='session'),
    path('profile/', ProfileView.as_view(), name='profile'),
    path('signup/request-code/', SignupCodeView.as_view(), name='signup-request-code'),
    path('signup/verify-code/', VerifySignupView.as_view(), name='signup-verify-code'),
] + router.urls
