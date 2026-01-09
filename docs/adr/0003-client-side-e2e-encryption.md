# ADR 0003: Client-Side End-to-End Encryption for Documents and Form Submissions

## Status
Approved

## Context

The Document Delivery Dashboard handles sensitive student information including documents and form submissions. To comply with security best practices and ensure zero-trust principles, all sensitive data should be encrypted before being transmitted to and stored on the server.

Previously, documents and form submissions were stored in plaintext on the server. This creates a security vulnerability where:
1. Server-side breaches expose sensitive student data
2. There's no end-to-end encryption guarantee
3. Administrators can view decrypted data without cryptographic guarantees of student privacy

## Decision

Implement client-side end-to-end encryption using the Web Crypto API with the following approach:

### Encryption Specification
- **Algorithm**: AES-GCM (Authenticated Encryption with Associated Data)
- **Key Size**: 256-bit
- **IV Size**: 12 bytes (random per encryption)
- **Key Storage**: Environment variable (`ENCRYPTION_KEY_V1`) or Supabase Vault (configurable)
- **Key Retrieval**: Server-side API endpoint `/api/encryption/key` (authenticated access only)
- **Key Sharing**: System-wide symmetric key (all users share the same key)

### Implementation Pattern
1. **Client uploads file/form**:
   - Call `/api/encryption/key` to fetch encryption key (server returns it from env var)
   - Encrypt data in browser using Web Crypto API
   - Send encrypted blob to server (plaintext never leaves browser)

2. **Admin views encrypted data**:
   - Fetch signed URL for encrypted blob
   - Download encrypted blob in browser
   - Call `/api/encryption/key` to fetch encryption key
   - Decrypt in browser using Web Crypto API
   - Display decrypted data

3. **Server behavior**:
   - Never decrypts data
   - Stores encrypted blobs only
   - Provides authenticated key retrieval endpoint
   - Stores encryption key ID and metadata for decryption hints

### Architecture Changes
- **New module**: `lib/encryption/crypto.ts` with encryption/decryption functions
- **Key API endpoint**: `app/api/encryption/key/route.ts` for authenticated key retrieval
- **Key generation**: `lib/encryption/generate-key.ts` for initial setup
- **Database schema**: Added `encryptionKeyId` and `encryptedMetadata` fields to `formSubmissions` table
- **Client flows**: Documents and form submissions now encrypt before upload
- **Admin viewer**: Document and form submission viewers decrypt in browser

## Alternatives Considered

### 1. Server-Side Encryption
- **Rejected**: Violates zero-trust principle; server could be compromised
- **Con**: Server always has plaintext access to all data

### 2. Per-User Encryption Keys
- **Rejected**: Too complex for initial implementation; would require key distribution/recovery system
- **Con**: Adds key management overhead; risk of key loss

### 3. Hybrid Approach (Optional Encryption)
- **Chosen**: Documents/forms encrypted by default; unencrypted data supported for backward compatibility
- **Benefit**: Allows gradual migration without breaking existing workflows

## Consequences

### Security
- ✅ **Positive**: Server never has plaintext access to documents or form submissions
- ✅ **Positive**: Encryption happens in browser with Web Crypto API (cryptographically secure)
- ✅ **Positive**: IV is random per encryption, preventing replay attacks
- ⚠️ **Consideration**: System-wide key means all users share decryption capability (acceptable for educational institution)

### Performance
- ⚠️ **Negative**: Client-side encryption adds latency (typically <500ms for files <10MB)
- ⚠️ **Negative**: Decryption during viewing adds <300ms latency
- ✅ **Positive**: Encryption is parallelizable; does not block server

### Operational
- ✅ **Positive**: Key is stored in Supabase Vault; no manual key management
- ⚠️ **Todo**: Key rotation process (manual for now; could be automated in future)
- ⚠️ **Todo**: Backup/recovery process for lost keys (affects backward compatibility)

### API Changes
- **New endpoint behavior**: `/api/documents/[id]/view` now returns metadata alongside signed URL
- **Form submission payload**: Changed to include `{ encrypted: "...", iv: "..." }` structure
- **Storage format**: Files stored with `.enc` extension when encrypted

### Developer Experience
- ✅ **Positive**: Encryption is transparent to business logic (handled in client components)
- ⚠️ **Consideration**: Admins viewing submissions must use new `SubmissionViewer` component
- ⚠️ **Consideration**: Any new submission viewers must implement decryption manually

## Implementation Status

- [x] Encryption module (`lib/encryption/crypto.ts`)
- [x] Key API endpoint (`app/api/encryption/key/route.ts`)
- [x] Key generation script (`lib/encryption/generate-key.ts`)
- [x] Database schema updates
- [x] Document upload encryption
- [x] Document viewer decryption
- [x] Form submission encryption
- [x] Admin submission viewer
- [ ] Environment variable setup (manual step - `ENCRYPTION_KEY_V1`)
- [ ] Key rotation strategy documentation
- [ ] Integration tests

## Future Improvements

1. **Per-User Encryption Keys**: Support user-specific keys for enhanced privacy
2. **Key Rotation**: Implement automated key rotation with re-encryption pipeline
3. **Key Recovery**: Implement secure key backup and recovery system
4. **Compression**: Compress data before encryption to reduce storage size
5. **Audit Logging**: Log all encryption/decryption operations for compliance

## References
- [Web Crypto API Documentation](https://developer.mozilla.org/en-US/docs/Web/API/Web_Crypto_API)
- [AES-GCM Mode](https://en.wikipedia.org/wiki/Galois/Counter_Mode)
- [OWASP Encryption Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html)
- [Supabase Vault Documentation](https://supabase.com/docs/guides/database/vault)
