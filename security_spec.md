# Security Specification (FIA 22/23 Portal Firestore Rules)

## 1. Data Invariants
1. **Master Auth Gate**: Every read and write operation requires `request.auth != null` and `request.auth.token.email_verified == true`. Unauthenticated internet requests are denied everywhere (`match /{document=**} { allow read, write: if false; }`).
2. **Enrollment Approval Gate**: Any verified Google user may submit ONE `enrollments/{regKey}` document ONLY with `status == 'PENDING'`, `applicantUid == request.auth.uid`, valid SEUSL Reg No (`^SEU/(IS|AL)/22/\d{3,4}$`), and `requestedAt == request.time`. Only `isAdmin()` may transition an enrollment or promote a user into `studentsPublic` / `studentProfiles`.
3. **PII Isolation**: Private student PII (`studentProfiles/{regKey}` with phone/email/PIN, `studentDues/{regKey}`, `enrollments/{regKey}`, `attendanceCourses/{courseId}`, `gpaCourses/{courseId}`) is strictly readable ONLY by its matching owner (`ownerUid == request.auth.uid` or verified email match on own profile) or `isAdmin()`.
4. **Admin Exclusivity**: Official alerts, official timetable slots, leads, track updates, public Baithul Maal ledger, student dues, election config, committee list, and portal branding (`portalConfig`) are writable ONLY by `isAdmin()`.
5. **Atomic Single-Vote Integrity**: A verified user may cast a ballot for a position ONLY when `electionConfig/main.isVotingOpen == true`, creating `/voterRecords/{uid}_{positionId}` and incrementing `/candidates/{candidateId}.voteCount` by exactly `+1` inside the same atomic batch (`existsAfter`).
6. **Strict Field Allowlists & Size Bounds**: Every `create` validates exact `keys().hasAll(...)` and `keys().hasOnly(...)` plus `.size()` limits on every string; every `update` validates schema via `isValid*()` and `affectedKeys().hasOnly(...)`.

## 2. The "Dirty Dozen" Attack Payloads (All Must Fail with PERMISSION_DENIED)
1. **Self-Approval Injection**: Student creates `enrollments/SEU_IS_22_999` with `status: "APPROVED"` (or `"REJECTED"`).
2. **UID Spoofing on Enrollment**: User A creates `enrollments/SEU_IS_22_888` with `applicantUid: "someone_else_uid"`.
3. **Direct Directory Tampering**: Non-admin user attempts `setDoc` on `studentsPublic/SEU_IS_22_888` or `studentProfiles/SEU_IS_22_888`.
4. **Shadow Field Injection**: User creates `sharedNotes/999` adding undocumented field `isOfficialAdminNote: true`.
5. **PII Blanket Listing**: Non-admin student runs `getDocs(collection(db, "studentProfiles"))` or `getDocs(collection(db, "studentDues"))` without owner `where` clause.
6. **Unverified Email Admin Spoof**: Attacker signs in with token where `email == "muaathahamed04@gmail.com"` but `email_verified == false`.
7. **Double Vote / Ballot Stuffing**: Student updates `candidates/1` setting `voteCount: existing + 50` or skips creating `voterRecords/{uid}_{positionId}`.
8. **Closed Election Voting**: Student attempts atomic vote batch when `electionConfig/main.isVotingOpen == false`.
9. **Resource Exhaustion (1MB String)**: User submits a 900KB `linkOrContent` string into `sharedNotes/999` or junk >128 char doc ID.
10. **Personal Timetable Hijack**: User A updates `timetable/9` (`isPersonal: true`, `ownerUid: "userB"`).
11. **Timestamp Forgery**: User creates `enrollments/SEU_IS_22_777` with `requestedAt` backdated instead of server timestamp `request.time`.
12. **Portal Branding Defacement**: Non-admin student attempts `setDoc` on `portalConfig/settings` to change `logoDataUrl` or `brandWordmark`.
