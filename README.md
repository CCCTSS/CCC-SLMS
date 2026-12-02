# CCC - SLMS

School Learning Management System for Corpus Christi College, Diego Martin.

- Teachers: lesson plans (reviewed by HODs), syllabus and resources, daily roll, CAP marks on the school CAP Sheet, feedback to HODs.
- HODs: review lesson plans, reply to feedback, roll overview.
- Students: their lessons, marks and attendance.

Open: https://ccctss.github.io/slms/

## Hosting

This repository is published with GitHub Pages (Settings → Pages → Deploy from a branch → `main` / root).
The data lives in the school's Supabase project. Only the public (publishable) key is in this code; every
action is checked on the server against the signed-in user's role.

Accounts are created by the administrator inside the app (Admin tab). Never put passwords in this repository.

Managed by Ms Tisha Cox, IT Administrator.
