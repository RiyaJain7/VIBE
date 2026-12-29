# VIBE Firestore Security Specification

## 1. Data Invariants
1. **Admin Authority**: Only UIDs present in `/admins/{uid}` or matching the verified runtime owner email (`tusharjeetrout04@gmail.com` with `email_verified == true`) may mutate `/products`, `/coupons`, `/siteConfig`, order fulfillment statuses, or support ticket statuses.
2. **PII Isolation**: `/users/{userId}`, `/orders/{orderId}`, and `/supportTickets/{ticketId}` contain emails, phone numbers, and addresses. Reads and list queries are strictly restricted to `resource.data.ownerId == request.auth.uid` (or `userId == request.auth.uid`) or `isAdmin()`.
3. **Immutable Ownership & Timestamps**: `ownerId`, `authorId`, `uid`, and `createdAt` cannot be modified after creation. All `createdAt` and `updatedAt` fields must match `request.time`.
4. **No Self-Assigned Roles**: `/admins/{userId}` denies all client writes. `/users/{userId}` does not accept any `role` or `isAdmin` field.
5. **Terminal Order Locking**: Once an order reaches `delivered` or `cancelled`, customers cannot mutate it. Customers may only transition non-terminal orders to `cancelled` (before shipped) or `return_requested` (after delivered? No, only via admin for return approval or from `shipped`/`delivered` to `return_requested`? We allow `return_requested` only on `delivered` orders by owner, and `cancelled` only on `placed`/`confirmed`/`processing` orders by owner).

## 2. Dirty Dozen Attack Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated write to `/products/vibe-one` (`basePrice: 1`).
2. Non-admin customer updating `/products/vibe-pro` (`basePrice: 100`).
3. Shadow update on `/users/{uid}` injecting `{ isAdmin: true }`.
4. Email spoofing: token with admin email string but `email_verified: false`.
5. Non-owner reading `/users/{otherUid}`.
6. Non-owner listing `/orders` without matching `ownerId == request.auth.uid`.
7. Order creation with mismatched `ownerId != request.auth.uid`.
8. Order update attempting to change `total` from `4999` to `0` as customer.
9. Order creation with client-forged `createdAt` timestamp instead of `request.time`.
10. Document ID poisoning: `/products/{1500-char-string}` or spaces/slashes.
11. Review creation with `rating: 99` or 5000-character comment string.
12. Support ticket read by another signed-in user who is not the owner or admin.
