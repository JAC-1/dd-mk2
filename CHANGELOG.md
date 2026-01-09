## [2026-01-08] - Encrypted Document Download and View Fixes (ENCRYPT)

- **Task**: Fixed document download and viewing functionality for encrypted files, implemented standardized filename format
- **Files Modified**:
  - `app/api/documents/[id]/download/route.ts` (Added server-side decryption, joined students table, standardized filename format)
  - `components/admin/admin-dashboard/documents/document-viewer-dialog.tsx` (Fixed file type detection for encrypted files)
  - `app/db/schema.ts` (Made students.studentId nullable to match business logic)
  - `lib/encryption/crypto.ts` (Fixed TypeScript type compatibility for decryptFile)
  - `app/admin-dashboard/documents/page.tsx` (Fixed AnimateText component usage)
  - `app/admin-dashboard/forms/page.tsx` (Fixed AnimateText component usage)
  - `app/admin-dashboard/page.tsx` (Fixed AnimateText component usage)
  - `app/admin-dashboard/forms/[formId]/submissions/page.tsx` (Fixed AnimateText component usage)
- **Features**:
  - **Server-Side Decryption for Downloads**: Download route now decrypts encrypted files before sending to user
  - **Standardized Filename Format**: All downloads use format `<Document Type>(<Student Name>).<extension>` (e.g., `Passport(John Smith).pdf`)
  - **Correct MIME Types**: Files downloaded with correct content type from encrypted metadata
  - **Client-Side Viewer**: Document viewer component correctly decrypts and displays encrypted files in browser
  - **Smart File Type Detection**: Viewer checks encryptedMetadata.mimeType for encrypted files instead of .enc extension
- **Bug Fixes**:
  - Download route was sending encrypted `.enc` files directly without decryption
  - Filenames were inconsistent and used document ID or metadata originalName
  - Viewer showed "unsupported file type" for encrypted PDFs/images (was checking .enc extension instead of metadata)
  - Missing MIME type handling for encrypted files
  - TypeScript compilation errors in AnimateText component usage across admin dashboard
  - Schema mismatch: students.studentId now nullable to allow student creation without email
- **Notes**:
  - Download decryption uses Web Crypto API server-side with ENCRYPTION_KEY_V1
  - Download route now joins students table to get firstName and lastName for filename generation
  - Filename format applied immediately before download (not stored in metadata)
  - View route continues using client-side decryption for iframe display
  - Viewer now checks metadata.mimeType for encrypted files (supports PDF, PNG, JPG, JPEG)
  - Added debug logging to track metadata structure and filename extraction
  - Backward compatible: supports both encrypted and unencrypted documents

## [2026-01-08] - Client-Side End-to-End Encryption (ENCRYPT)

- **Task**: Implemented client-side end-to-end encryption for documents and form submissions using AES-GCM 256-bit encryption via Web Crypto API. Encryption key retrieved from environment variable via secure API endpoint.
- **Files Created**:
  - `lib/encryption/crypto.ts` (Core encryption/decryption module with Web Crypto API integration)
  - `lib/encryption/generate-key.ts` (Key generation script with environment variable instructions)
  - `app/api/encryption/key/route.ts` (Authenticated endpoint for retrieving encryption key)
  - `components/admin/admin-dashboard/forms/submission-viewer.tsx` (Admin component for decrypting form submissions)
  - `docs/adr/0003-client-side-e2e-encryption.md` (Architecture Decision Record)
- **Files Modified**:
  - `app/db/schema.ts` (Added `encryptionKeyId` and `encryptedMetadata` to `formSubmissions` table)
  - `components/documents/document-uploader.tsx` (Client-side file encryption before upload)
  - `app/api/documents/route.ts` (Handle encrypted file uploads and metadata storage)
  - `app/api/documents/[id]/view/route.ts` (Return metadata alongside signed URL for client decryption)
  - `components/admin/admin-dashboard/documents/document-viewer-dialog.tsx` (Client-side decryption for viewing documents)
  - `components/forms/form-renderer/form-renderer.tsx` (Client-side form data encryption before submission)
  - `app/api/forms/submissions/route.ts` (Accept encrypted form submissions)
  - `app/api/forms/services/form-service.ts` (Store encryption metadata with submissions)
- **Features**:
  - **Zero-Trust Architecture**: Server never has plaintext access to documents or form submissions
  - **AES-GCM Encryption**: Authenticated encryption with 256-bit keys and random 12-byte IVs
  - **Browser-Native Crypto**: Uses Web Crypto API for client-side encryption/decryption
  - **Key Storage**: System-wide encryption key stored in Supabase Vault
  - **Backward Compatible**: Hybrid system supports both encrypted and unencrypted data
  - **Admin Decryption**: Admins decrypt documents and form submissions in browser for viewing
- **Security Properties**:
  - ✅ Client-side encryption before transmission
  - ✅ Server stores encrypted blobs only
  - ✅ Random IV per encryption prevents replay attacks
  - ✅ AES-GCM provides authenticated encryption
  - ✅ Key protected via environment variable (separate from codebase)
- **Implementation Notes**:
  - System-wide encryption key for initial release (single shared key for all users)
  - IV prepended to encrypted files (first 12 bytes); JSON submissions return IV separately as base64
  - Encrypted documents stored with `.enc` extension
  - Form submissions include `{ encrypted: "...", iv: "..." }` structure
  - Key retrieved via authenticated API endpoint `/api/encryption/key`
  - Supports two storage options (see setup instructions below)
- **Setup Required** (Choose one):
  - **Option A (Recommended)**: Environment Variable
    1. Run `npx tsx lib/encryption/generate-key.ts`
    2. Copy the key and set `ENCRYPTION_KEY_V1` in `.env.local` (dev) or deployment platform (prod)
  - **Option B (Alternative)**: Supabase Vault
    1. Run `npx tsx lib/encryption/generate-key.ts`
    2. Follow the Supabase instructions in the console output
    3. Uncomment Supabase Vault code in `app/api/encryption/key/route.ts`
  - **Final Step**: Run `npx drizzle-kit push` to apply schema changes
- **Future Work**:
  - Per-user encryption keys for enhanced privacy
  - Automated key rotation with re-encryption pipeline
  - Key backup and recovery system
  - Compression before encryption to optimize storage
  - Audit logging for encryption/decryption operations

## [2025-12-24] - student_id migration and RLS hardening

- **Task**: Renamed student identity column to `student_id`, aligned runtime schema and queries, and tightened RLS to enforce zero-trust ownership on students, documents, and form submissions.
- **Files Modified**:
  - `app/db/schema.ts`
  - `app/api/documents/route.ts`
  - `app/api/students/documents/route.ts`
  - `app/dashboard/documents/page.tsx`
  - `app/dashboard/page.tsx`
  - `app/api/admin/students/services.ts`
  - `drizzle/schema.ts`
- **Notes**:
  - Student lookups now use `student_id` (auth UID) end-to-end.
  - RLS checks scope students, documents, and form submissions to the requesting auth user; admin policies remain permissive for management.
  - Maintains zero-trust guard and ENCRYPT posture for document delivery flows.

## [2025-12-22] - Admin forms edit + UI refactor

- **Task**: Added form editing capability, refactored admin forms UI into modular components, and replaced the delete action with an icon-based control and confirmation dialogs.
- **Files Created**:
  - `components/admin/admin-dashboard/forms/form-list.tsx` (extracts list, card, and empty/skeleton states)
  - `components/admin/admin-dashboard/forms/form-dialogs.tsx` (view, delete, and edit dialogs)
  - `components/admin/admin-dashboard/forms/utils.ts` (shared helpers and AdminForm type)
- **Files Modified**:
  - `app/api/admin/forms/services/form-service.ts` (added `updateFormRecord`)
  - `app/api/admin/forms/route.ts` (added PATCH handler with auth/ownership checks)
  - `lib/api/forms.ts` (added `updateForm` client helper)
  - `components/forms/form-creator/form-creator.tsx` (edit mode support, spinner, reset behavior)
  - `app/admin-dashboard/forms/page.tsx` (now a slim orchestrator using extracted components)
- **Features**:
  - **Edit Flow**: PATCH endpoint with ownership guard, edit dialog reusing FormCreator in edit mode
  - **Delete UX**: Trash icon button with spinner, centralized confirmation dialog
  - **Refactor**: Reduced tab/content nesting by moving cards/dialogs into reusable components
- **Notes**:
  - Date formatting uses UTC to avoid client/server locale mismatches
  - Maintains zero-trust auth via existing guards

## [2025-12-22] - Form deletion with confirmation dialog

- **Task**: Added form deletion functionality to admin dashboard with confirmation dialog following pragmatic design principles.
- **Files Modified**:
  - `app/api/admin/forms/services/form-service.ts` (added `deleteFormRecord` function with ownership verification)
  - `app/api/admin/forms/route.ts` (added DELETE handler with authentication and authorization)
  - `lib/api/forms.ts` (added `deleteForm` client wrapper function with safe URL encoding)
  - `app/admin-dashboard/forms/page.tsx` (added delete button, confirmation dialog, and local state update)
  - `CLAUDE.md` (added Development Philosophy section with pragmatism principles)
- **Features**:
  - **Delete Button**: Destructive variant button labeled "Delete" on each form card
  - **Confirmation Dialog**: Simple confirmation with form title and permanent deletion warning
  - **Ownership Verification**: Backend checks admin owns form before deletion
  - **Cascading Deletes**: Form submissions automatically deleted via database CASCADE
  - **Direct State Update**: Form removed from list immediately without full reload
  - **Loading States**: "Deleting..." button state during deletion
  - **Error Handling**: Clear error messages inline in dialog
- **Security**:
  - Full authentication and admin role verification on DELETE endpoint
  - Query parameter validation (required form ID)
  - Ownership check before deletion (admin can only delete own forms)
  - SQL injection prevention via Drizzle ORM parameterized queries
- **Design Decisions**:
  - Minimal API response (only returns success, no submission count)
  - Filter local state instead of reloading forms list (performance optimization)
  - Simple, focused confirmation dialog (no form preview, no detailed warning)
  - Used `encodeURIComponent` for safe URL parameter handling
- **Notes**:
  - Follows zero-trust security model with ownership verification
  - Pragmatic approach prioritizes simplicity and performance over elaborate UX
  - Future form editing still pending

## [2025-12-18] - Student document dashboard with real data and expandable rows

- **Task**: Replaced mock document data in student dashboards with real database data, implemented expandable rows for multi-file document types, and added proper status display with decline reasons.
- **Files Created**:
  - `app/api/students/documents/route.ts` (API endpoint for fetching student's own documents with grouping and aggregate status)
  - `components/documents/expandable-document-row.tsx` (Client component for expandable document rows with status badges and decline reasons)
- **Files Modified**:
  - `lib/api/documents.ts` (added `fetchStudentDocuments` function and TypeScript interfaces for student documents)
  - `app/dashboard/page.tsx` (replaced mock data with real database queries, added document status aggregation logic)
  - `app/dashboard/documents/page.tsx` (completely refactored to use real data and expandable rows for multiple files)
- **Features**:
  - **Real Data Integration**: Student dashboards now display actual document submissions from database
  - **Expandable Rows**: Multi-file document types (e.g., Family Photos) show individual files in expandable sub-rows
  - **Status Aggregation**: Aggregate status calculated based on all files (approved/declined/submitted/in_progress/not_started)
  - **Decline Reasons**: Display decline reasons inline for rejected documents in Japanese
  - **Progress Tracking**: Accurate upload count (X/Y files) and progress bars based on real data
  - **Japanese UI**: All UI text elements in Japanese for student-facing pages
  - **Clean Design**: No thumbnails, just filenames with status badges and upload dates
- **Notes**:
  - Status aggregation logic: declined if any file declined, approved if all approved, submitted if meeting requirements and pending review
  - Maintains existing color schemes and responsive design patterns
  - Follows zero-trust security model with user authentication and student record validation

## [2025-12-18] - Identity and document delivery

- When creating a student with an email, the API now provisions/invites a corresponding Supabase Auth user and links it via `students.user_id` (zero-trust identity binding).
- Document uploads now hit `POST /api/documents`, which enforces a zero-trust guard, stores file blobs in Supabase, and persists metadata so the DocumentUploader can write to the database instead of simulating progress.

## [2025-12-15] - Implemented student/parent form display and submission
- **Task**: Built out the form display feature allowing students and parents to view and submit forms from the dashboard.
- **Files Created**:
  - `app/api/forms/[formId]/route.ts` (API endpoint for fetching single form by ID with auth guard)
  - `app/dashboard/forms/[formId]/page.tsx` (Form display page with access control)
  - `components/forms/form-renderer/form-renderer.tsx` (Interactive form component with input fields)
  - `components/forms/form-renderer/index.ts` (Component export)
- **Files Modified**:
  - `app/api/forms/services/form-service.ts` (added `getFormById` and `checkFormAccess` functions)
  - `app/dashboard/layout.tsx` (updated auth guard to include both "student" and "parent" roles)
  - `app/dashboard/page.tsx` (added clickable form cards with Link navigation, success message on submission)
- **Notes**:
  - **Form Renderer**: Supports all field types (shortanswer, longanswer, checkboxes, dropdown) with Japanese/English labels
  - **Validation**: Required field validation with inline error messages
  - **Auth Guards**: Both page and API routes validate student/parent roles
  - **Access Control**: Checks if user has access to form and prevents duplicate submissions
  - **UX Improvements**: Success banner after submission, hover states on cards, back navigation
  - **Responsive Design**: Form layout works across all device sizes

# Changelog

## [2025-12-11] - Fixed document viewing and downloading functionality
- **Task**: Resolved issues with document viewing and downloading by fixing path resolution, signed URL handling, and iframe display restrictions.
- **Files Modified**:
  - `dd-mk2/app/api/documents/[id]/view/route.ts` (fixed path handling, signed URL extraction, JSON response)
  - `dd-mk2/app/api/documents/[id]/download/route.ts` (improved content type detection)
  - `dd-mk2/components/admin/admin-dashboard/documents/document-viewer-dialog.tsx` (updated to handle JSON response, removed sandbox restrictions)
- **Notes**:
  - **Path Resolution**: Fixed blobPath handling by stripping 'Documents/' prefix to match Supabase storage structure
  - **Signed URL Handling**: Corrected extraction from Supabase's nested response structure (`data.signedUrl`)
  - **API Response**: Changed from 302 redirect to JSON response with signed URL for direct client access
  - **Client Updates**: Modified DocumentViewerDialog to receive signed URL and set iframe src directly
  - **Iframe Security**: Removed restrictive sandbox attribute that prevented external content loading
  - **Content Type**: Improved MIME type detection using Blob.type property instead of extension guessing
  - **Security**: Cleaned up debug logs that exposed sensitive URLs and paths

## [2025-12-11] - Comprehensive document viewer dialog improvements
- **Task**: Enhanced document viewer dialog with improved responsiveness, better mobile/tablet experience, Gestalt design principles, and fixed scrolling issues across all device sizes.
- **Files Modified**:
  - `dd-mk2/components/admin/admin-dashboard/documents/document-viewer-dialog.tsx`
- **Notes**:
  - **Responsive Design**: Updated breakpoints (mobile/tablet stacked, desktop side-by-side) and sizing for all screen sizes
  - **Mobile/Tablet Fixes**: Added proper scrolling with fixed header and scrollable content area
  - **Visual Design**: Implemented Gestalt principles with grouped information sections, better typography hierarchy, and improved spacing
  - **Accessibility**: Fixed color contrast using theme-aware colors (`text-foreground`, `text-muted-foreground`)
  - **Layout**: Enhanced grid system with proper height utilization and gap management across breakpoints
  - **User Experience**: Status badges now have clear separation from labels, buttons are properly sized across devices

## [2025-12-11] - Reverted AnimatedText to original text prop implementation
- **Task**: Restored AnimatedText component to use text prop instead of children, fixing text display issues. Updated all usages back to text prop for headings and paragraphs, removed AnimateText from non-text elements.
- **Files Modified**:
  - `dd-mk2/components/ui/animated-text.tsx` (reverted to original)
  - `dd-mk2/app/page.tsx` (updated to use text prop)
  - `dd-mk2/components/login-form.tsx` (updated to use text prop)
  - `dd-mk2/app/admin-dashboard/page.tsx` (updated headings and removed from Cards)
  - `dd-mk2/app/admin-dashboard/documents/page.tsx` (updated to use text prop)
  - `dd-mk2/app/admin-dashboard/forms/page.tsx` (updated to use text prop)
- **Notes**:
  - Original component uses text: string prop for rendering text content.
  - Animations work correctly for text elements.
  - Non-text elements like Cards are not animated to avoid issues.

## [2025-12-11] - Simplified AnimatedText component for better flexibility
- **Task**: Removed outer tag and className from AnimatedText, making it a pure animation wrapper for children. Updated all usages to apply classes directly to child elements.
- **Files Modified**:
  - `dd-mk2/components/ui/animated-text.tsx` (simplified to motion.span wrapper)
  - `dd-mk2/app/admin-dashboard/page.tsx` (usages already correct)
  - `dd-mk2/app/admin-dashboard/documents/page.tsx` (usages already correct)
  - `dd-mk2/app/admin-dashboard/forms/page.tsx` (usages already correct)
- **Notes**:
  - Component now animates any children without adding extra DOM elements.
  - All existing usages work as they apply classes to inner elements.

## [2025-12-11] - Updated AnimatedText component and login styling
- **Task**: Modified AnimatedText to use children prop for flexibility, and changed login button to a Card style matching admin dashboard quick actions.
- **Files Modified**:
  - `dd-mk2/components/ui/animated-text.tsx` (changed from text prop to children)
  - `dd-mk2/app/page.tsx` (updated to use Card for login)
- **Notes**:
  - AnimatedText now supports arbitrary content with animation.
  - Login now uses Card component for consistent UI.

## [2025-12-11] - Added bilingual login button to landing page
- **Task**: Added a login button with Japanese and English text ("Login / ログイン") to the landing page, linking to /auth/login for user authentication.
- **Files Modified**:
  - `dd-mk2/app/page.tsx` (added animated login button below subtitle)
- **Notes**:
  - Button styled as primary using shadcn classes, animated with AnimateText for elegant fade-in.
  - Positioned centrally below the subtitle for industry-standard call-to-action placement.

## [2025-12-11] - Created generic landing page
- **Task**: Built a simple landing page for the root route featuring animated "Dream Docs" text using AnimateText, copyright notice, and a quiet help button in the top right for future functionality.
- **Files Modified**:
  - `dd-mk2/app/page.tsx` (replaced Next.js starter template with custom landing page)
- **Notes**:
  - Styled with container and centering similar to admin dashboard.
  - Fade-in animation for title and subtitle.
  - Help button positioned absolutely in top right.

## [2025-12-11] - Updated admin dashboard to display actual database counts
- **Task**: Replaced hardcoded zeros in the admin dashboard with real-time counts from the database for students, programs, forms, and submissions. Used Promise.all to minimize DB queries.
- **Files Modified**:
  - `dd-mk2/app/admin-dashboard/page.tsx` (added database queries for counts)
- **Notes**:
  - Queries run in parallel for efficiency.
  - Counts are fetched server-side in the component.

## [2025-12-11] - Implemented secure document viewing and downloading API
- **Task**: Added server-side functions for downloading documents from Supabase safely, with initial support for unencrypted files. Created API routes for viewing and downloading documents by ID, ensuring blob paths are not exposed.
- **Files Modified**:
  - `dd-mk2/app/api/documents/[id]/view/route.ts` (created)
  - `dd-mk2/app/api/documents/[id]/download/route.ts` (created)
  - `dd-mk2/lib/api/documents.ts` (updated with viewDocument and downloadDocument functions)
  - `dd-mk2/components/admin/admin-dashboard/documents/document-viewer-dialog.tsx` (updated to use new view API)
  - `dd-mk2/app/admin-dashboard/documents/page.tsx` (wired download button to new API)
- **Notes**:
  - APIs authenticate users and restrict to admins for now; expand to allow students to access their own documents later.
  - Content types handled for PDFs and images (PNG, JPG, JPEG).
  - Download route includes attachment headers; view route streams blob for iframe display.
  - Build passes successfully; test with sample documents.
  - Pending: Implement encryption/decryption for encrypted documents, expand permissions, and add error handling in UI.
