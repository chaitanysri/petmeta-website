# Trainer login: one-time setup

The trainer area lives at `/trainer` (sign in / register / dashboard) and `/admin/trainers` (approvals).

## 1. Publish the database rules (required)
Firebase Console → project `petmeta-e8470` → Firestore Database → Rules.
Replace the rules with the contents of `firestore.rules` from this repo and click **Publish**.
Without this step, booking requests and trainer accounts will show "isn't available yet".

## 2. Make yourself admin (to approve trainers)
Run once (same as for the partner admin page):
    $env:GOOGLE_APPLICATION_CREDENTIALS="D:\keys\petmeta-admin.json"
    node scripts/grant-admin.cjs your-email@example.com
Sign out and back in. Never commit the key file.

## 3. Approve a trainer
Trainer registers at `/trainer` → you open `/admin/trainers` → click **Approve**.
(You can also open Firestore → `trainers` → the trainer's document → set `status` to `approved`.)

## How it works
- Customers book a program: the request is saved to Firestore (`trainingRequests`) with status `pending`.
- Approved trainers see pending requests for the pets they train, and click **Accept**.
- The customer's "My training requests" then shows "Confirmed" with the trainer's name and phone.
- A trainer can mark a session completed or release it back to the pool. Customers can cancel.
