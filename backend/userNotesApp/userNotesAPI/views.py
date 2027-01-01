
import secrets
import smtplib
import time

from django.conf import settings
from django.contrib.auth.hashers import check_password, make_password
from django.core.exceptions import ValidationError
from django.core.mail import send_mail
from django.core.validators import validate_email
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_protect, ensure_csrf_cookie
from rest_framework import status, viewsets
from rest_framework.exceptions import NotAuthenticated
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import UserDetails, Note
from .serializers import UserDetailsSerializer, NoteSerializer

# Create your views here.
class CsrfTokenView(APIView):
    permission_classes = [AllowAny]

    @method_decorator(ensure_csrf_cookie)
    def get(self, request):
        return Response({"detail": "CSRF cookie set"})

@method_decorator(csrf_protect, name="dispatch")
class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        name = request.data.get("name")
        password = request.data.get("password")

        if not isinstance(name, str) or not isinstance(password, str):
            return Response(
                {"detail": "Name and password are required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        matched_user = None
        for user in UserDetails.objects.filter(name=name).order_by("pk"):
            if check_password(password, user.password):
                matched_user = user
                break

            # Upgrade an existing plain text password after a successful login.
            if user.password == password:
                user.password = make_password(password)
                user.save(update_fields=["password"])
                matched_user = user
                break

        if matched_user is None:
            return Response(
                {"detail": "Invalid name or password."},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        request.session.cycle_key()
        request.session["userdetails_id"] = matched_user.pk
        return Response({"id": matched_user.pk, "name": matched_user.name})

class SessionView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        user_id = request.session.get("userdetails_id")
        user = UserDetails.objects.filter(pk=user_id).first()

        if user is None:
            request.session.flush()
            return Response(
                {"detail": "Authentication required."},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        return Response({"id": user.pk, "name": user.name})


@method_decorator(csrf_protect, name="dispatch")
class ProfileView(APIView):
    permission_classes = [AllowAny]

    def get_user(self, request):
        user_id = request.session.get("userdetails_id")
        return UserDetails.objects.filter(pk=user_id).first()

    def get(self, request):
        user = self.get_user(request)
        if user is None:
            return Response({"detail": "Authentication required."}, status=status.HTTP_401_UNAUTHORIZED)
        return Response({"id": user.pk, "name": user.name, "email": user.email})

    def put(self, request):
        user = self.get_user(request)
        if user is None:
            return Response({"detail": "Authentication required."}, status=status.HTTP_401_UNAUTHORIZED)

        name = request.data.get("name")
        email = request.data.get("email")
        if not isinstance(name, str) or not isinstance(email, str):
            return Response({"detail": "Username and email are required."}, status=status.HTTP_400_BAD_REQUEST)
        name = name.strip()
        email = email.strip().lower()
        if not name or len(name) > 100:
            return Response({"detail": "Username must be between 1 and 100 characters."}, status=status.HTTP_400_BAD_REQUEST)
        try:
            validate_email(email)
        except ValidationError:
            return Response({"detail": "Enter a valid email address."}, status=status.HTTP_400_BAD_REQUEST)
        if UserDetails.objects.filter(name__iexact=name).exclude(pk=user.pk).exists():
            return Response({"detail": "That username is already taken."}, status=status.HTTP_409_CONFLICT)
        if UserDetails.objects.filter(email__iexact=email).exclude(pk=user.pk).exists():
            return Response({"detail": "An account with this email already exists."}, status=status.HTTP_409_CONFLICT)

        user.name = name
        user.email = email
        user.save(update_fields=["name", "email"])
        return Response({"id": user.pk, "name": user.name, "email": user.email})

    def post(self, request):
        user = self.get_user(request)
        if user is None:
            return Response({"detail": "Authentication required."}, status=status.HTTP_401_UNAUTHORIZED)
        current_password = request.data.get("current_password")
        new_password = request.data.get("new_password")
        if not isinstance(current_password, str) or not isinstance(new_password, str) or not new_password:
            return Response({"detail": "Current and new passwords are required."}, status=status.HTTP_400_BAD_REQUEST)
        if not check_password(current_password, user.password):
            return Response({"detail": "Current password is incorrect."}, status=status.HTTP_400_BAD_REQUEST)
        user.password = make_password(new_password)
        user.save(update_fields=["password"])
        return Response({"detail": "Password updated."})


@method_decorator(csrf_protect, name="dispatch")
class SignupCodeView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        email = request.data.get("email")
        name = request.data.get("name")
        if not isinstance(email, str) or not isinstance(name, str):
            return Response(
                {"detail": "A username and valid email are required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        email = email.strip().lower()
        name = name.strip()
        if not name:
            return Response(
                {"detail": "A username is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if len(name) > 100:
            return Response(
                {"detail": "Username must be 100 characters or fewer."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            validate_email(email)
        except ValidationError:
            return Response(
                {"detail": "Enter a valid email address."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if UserDetails.objects.filter(email__iexact=email).exists():
            return Response(
                {"detail": "An account with this email already exists."},
                status=status.HTTP_409_CONFLICT,
            )

        if UserDetails.objects.filter(name__iexact=name).exists():
            return Response(
                {"detail": "That username is already taken."},
                status=status.HTTP_409_CONFLICT,
            )

        pending = request.session.get("pending_signup_verification")
        now = time.time()
        if (
            pending
            and pending.get("email") == email
            and pending.get("expires_at", 0) > now
        ):
            return Response(
                {"detail": "A code was already sent. Wait for it to expire."},
                status=status.HTTP_429_TOO_MANY_REQUESTS,
            )

        mailer = settings.MAILERS.get("default", {})
        mail_options = mailer.get("OPTIONS", {})
        is_console_backend = (
            mailer.get("BACKEND")
            == "django.core.mail.backends.console.EmailBackend"
        )
        if not is_console_backend and (
            not mail_options.get("host") or not settings.DEFAULT_FROM_EMAIL
        ):
            return Response(
                {"detail": "Email sending is not configured on the backend."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        code = f"{secrets.randbelow(1_000_000):06d}"
        request.session["pending_signup_verification"] = {
            "email": email,
            "code_hash": make_password(code),
            "expires_at": now + 60,
            "attempts": 0,
        }
        request.session.set_expiry(60)

        try:
            sent_count = send_mail(
                subject="Your Me Notes verification code",
                message=f"Your verification code is {code}. It expires in 1 minute.",
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[email],
                fail_silently=False,
                using="default",
            )
        except (smtplib.SMTPException, OSError):
            request.session.pop("pending_signup_verification", None)
            return Response(
                {"detail": "The verification email could not be sent."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        if sent_count != 1:
            request.session.pop("pending_signup_verification", None)
            return Response(
                {"detail": "The verification email could not be sent."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        return Response(
            {"detail": "Verification code sent.", "expires_in": 60},
            status=status.HTTP_202_ACCEPTED,
        )


@method_decorator(csrf_protect, name="dispatch")
class VerifySignupView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        email = request.data.get("email")
        code = request.data.get("code")
        name = request.data.get("name")
        password = request.data.get("password")

        if not all(
            isinstance(value, str)
            for value in (email, code, name, password)
        ):
            return Response(
                {"detail": "Email, code, name, and password are required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        email = email.strip().lower()
        name = name.strip()
        pending = request.session.get("pending_signup_verification")

        if not pending or pending.get("email") != email:
            return Response(
                {"detail": "Request a new verification code."},
                status=status.HTTP_410_GONE,
            )

        if pending.get("expires_at", 0) <= time.time():
            request.session.pop("pending_signup_verification", None)
            return Response(
                {"detail": "The verification code expired. Request a new one."},
                status=status.HTTP_410_GONE,
            )

        if pending.get("attempts", 0) >= 5:
            request.session.pop("pending_signup_verification", None)
            return Response(
                {"detail": "Too many attempts. Request a new code."},
                status=status.HTTP_429_TOO_MANY_REQUESTS,
            )

        if not check_password(code, pending["code_hash"]):
            pending["attempts"] = pending.get("attempts", 0) + 1
            if pending["attempts"] >= 5:
                request.session.pop("pending_signup_verification", None)
                return Response(
                    {"detail": "Too many attempts. Request a new code."},
                    status=status.HTTP_429_TOO_MANY_REQUESTS,
                )
            request.session["pending_signup_verification"] = pending
            return Response(
                {"detail": "The verification code is incorrect."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if UserDetails.objects.filter(email__iexact=email).exists():
            request.session.pop("pending_signup_verification", None)
            return Response(
                {"detail": "An account with this email already exists."},
                status=status.HTTP_409_CONFLICT,
            )

        if UserDetails.objects.filter(name__iexact=name).exists():
            return Response(
                {"detail": "That username is already taken."},
                status=status.HTTP_409_CONFLICT,
            )

        serializer = UserDetailsSerializer(
            data={"name": name, "email": email, "password": password}
        )
        serializer.is_valid(raise_exception=True)
        user = serializer.save()

        request.session.cycle_key()
        request.session.pop("pending_signup_verification", None)
        request.session["userdetails_id"] = user.pk
        request.session.set_expiry(None)

        return Response(
            {"id": user.pk, "name": user.name},
            status=status.HTTP_201_CREATED,
        )


###############################################
class UserDetailsView(viewsets.ModelViewSet):
    queryset = UserDetails.objects.all()
    serializer_class = UserDetailsSerializer
    http_method_names = ["get", "put", "patch", "delete", "head", "options"]

class NoteView(viewsets.ModelViewSet):
    queryset = Note.objects.all()
    serializer_class = NoteSerializer


@method_decorator(csrf_protect, name="dispatch")
class UserNoteView(viewsets.ModelViewSet):
    serializer_class = NoteSerializer
    permission_classes = [AllowAny]

    def initial(self, request, *args, **kwargs):
        super().initial(request, *args, **kwargs)
        user_id = request.session.get("userdetails_id")
        self.session_user = UserDetails.objects.filter(pk=user_id).first()
        if self.session_user is None:
            raise NotAuthenticated("Authentication required.")

    def get_queryset(self):
        return Note.objects.filter(user=self.session_user)

    def perform_create(self, serializer):
        serializer.save(user=self.session_user)

