# Me Notes

Me Notes is a small notes app with a React frontend and a Django REST Framework backend. Users can sign up, log in, manage profile details, and create, edit, search, sort, and delete their own notes.

## Requirements

- Python 3.12 or newer
- Node.js 20.19+ or 22.12+ and npm (required by the Vite version in the lockfile)

## Backend setup

Open PowerShell at the project root and run:

```powershell
cd backend/userNotesApp
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install Django==6.1.4 djangorestframework==3.18.3 django-cors-headers==4.9.0
python manage.py migrate
python manage.py runserver 127.0.0.1:8000
```

The backend packages installed by that command are:

- `Django` — web framework and ORM
- `djangorestframework` — REST API views and serializers
- `django-cors-headers` — CORS middleware used by the Django settings

The backend uses SQLite, so no separate database server is needed. The first `migrate` command creates the local database and tables.

Signup verification emails use Django's console email backend by default. The verification code is printed in the terminal running Django.

## Frontend setup

Open a second PowerShell window at the project root and run:

```powershell
cd frontend
npm ci
cd me-notes
npm ci
npm run dev
```

The first `npm ci` installs **Tailwind CSS** from `frontend/package.json`. The second installs the React app's dependencies from `frontend/me-notes/package.json` and its lockfile:

- Runtime: `react`, `react-dom`, `react-router-dom`, and `axios`
- Development: `vite`, `@vitejs/plugin-react`, Vite devtools packages, `oxlint`, and React type packages

Open the local URL printed by Vite, usually `http://localhost:5173`.

The Vite development server forwards `/api` requests to Django at `http://127.0.0.1:8000`. Keep both the frontend and backend servers running while using the app.

The frontend package files and lockfiles must be uploaded to GitHub so `npm ci` can install the project dependencies. The project uses two frontend package folders: `frontend/` for Tailwind CSS and `frontend/me-notes/` for the React app.

## Useful frontend commands

Run these from `frontend/me-notes`:

```powershell
npm run build
npm run lint
```

## Main API routes

- `POST /api/signup/request-code/` — request an email verification code
- `POST /api/signup/verify-code/` — verify the code and create an account
- `POST /api/login/` — log in
- `GET /api/session/` — check the current session
- `GET /api/profile/` — get the signed-in user's profile
- `PUT /api/profile/` — update the signed-in user's username and email
- `GET /api/notes/` — list the signed-in user's notes
- `POST /api/notes/` — create a note for the signed-in user
- `PUT /api/notes/<id>/` — update one of the signed-in user's notes
- `DELETE /api/notes/<id>/` — delete one of the signed-in user's notes

The notes API uses the Django session to select the user. The frontend does not provide a user ID when requesting notes.

# Note from me

Hi stranger!! This is my first ever project that I created completely by myself. I'm still learning how to code and I have so many creative ideas. I've spent so much time learing concepts writing code but I think its not about remembering the code anymore.
Maybe I will use AI more often from now. Initially, I rejected using AI but I get it thy can't remember every line of code.
Watching AI do it like nothing was like watching toppers from school answering every questions 😓it felt real bad uk...
Anyways, Im used to it now and starting to like it.

No Worries, Enjoy and Keep c̶o̶d̶i̶n̶g̶ Creating 🫠❤️
