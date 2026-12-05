# Security Specification & Payload-First Audit

## 1. Data Invariants
1. **Identity & Ownership**: A `UserProfile` at `/users/{userId}` can only be created by the matching verified user (`request.auth.uid == userId`), and `uid` is immutable.
2. **Privilege Escalation Prevention**: Non-admin users may only register with `role: "student"` and cannot change `role` during updates. Admin access requires `email_verified == true` and either the bootstrapped admin email (`coachdesmond86@gmail.com`) or an explicit `/admins/{uid}` record.
3. **PII Isolation**: User email addresses are stored exclusively under `/users/{userId}/private/{docId}` and readable only by the document owner or a verified admin.
4. **Temporal & Array Integrity**: All `createdAt`/`updatedAt` timestamps must equal `request.time`. All `stamps` / `stampsUnlocked` arrays are bounded to `size() <= 6` and restricted to the 6 valid country IDs.
5. **Query Isolation**: Students listing `/users` or `/gameResults` can only match documents where `resource.data.uid == request.auth.uid`; only admins can list across all students.

## 2. The "Dirty Dozen" Rejection Payloads
1. Unauthenticated read/write to `/users/u1` -> `PERMISSION_DENIED`
2. Unverified email (`email_verified: false`) spoofing `coachdesmond86@gmail.com` -> `PERMISSION_DENIED`
3. Student self-assigning `role: "admin"` during `/users/{uid}` creation -> `PERMISSION_DENIED`
4. Student updating their own `role` from `"student"` to `"admin"` -> `PERMISSION_DENIED`
5. Shadow field (`isVerified: true`) injected into `/users/{uid}` -> `PERMISSION_DENIED`
6. Student reading `/users/otherUid/private/account` -> `PERMISSION_DENIED`
7. Student listing `/gameResults` without scoping to own `uid` -> `PERMISSION_DENIED`
8. Spoofed `uid` in `/gameResults` creation (`uid: "otherUid"`) -> `PERMISSION_DENIED`
9. Client-forged `createdAt` timestamp (`!= request.time`) -> `PERMISSION_DENIED`
10. Oversized `stampsUnlocked` array (`size() == 7`) or invalid country `"mars"` -> `PERMISSION_DENIED`
11. Oversized `displayName` (`> 80` chars) or invalid document ID (`150` chars) -> `PERMISSION_DENIED`
12. Student writing to `/settings/classroom` or `/customClues/{id}` -> `PERMISSION_DENIED`
