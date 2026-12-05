# Pet training requests: setup (one time)

Customers now send training requests to Firestore (`trainingRequests`). Trainers answer on the website at
**/trainer** (the Trainer dashboard; not in the business portal). Customers see the reply in **My training requests**.

## 1. Publish the Firestore rules
Both rule files were updated (`firestore.rules` and `business-backend/firestore.rules`).
Deploy the one your project actually uses:

    firebase deploy --only firestore:rules

(`firebase.business.json` points at `business-backend/firestore.rules`; use
`firebase deploy --config firebase.business.json --only firestore:rules` for that one.)
You can also paste the file's contents into Firebase Console → Firestore → Rules → Publish.

## 2. Register each trainer
Firebase Console → Firestore → **Start collection** `trainers` → Document ID = the trainer's
**Auth user UID** (Authentication → Users → copy UID; the portal also shows it on the
"not set up as a trainer" page) with fields:

    active  (boolean) = true
    name    (string)  = Trainer's display name, e.g. "Ravi Kumar"

Set `active` to false to remove access. Trainers can't create or edit this collection themselves.

## 3. Flow
1. Customer signs in -> program -> Book a session -> **Send booking request** (status *Pending*).
2. Trainer opens https://<your-site>/trainer -> **Accept**, **Suggest another time** or **Decline** (optional note).
3. Customer's My training requests updates live:
   Accepted / New time suggested (customer taps **Accept new time**) / Declined. Customers can also cancel.
4. Trainer can mark an accepted session **Completed**.

Not built yet: email notifications and Razorpay payment after acceptance.
