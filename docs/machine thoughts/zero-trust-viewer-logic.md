# Grok Generated Advice

After asking Grok what I should do in terms of "viewing" an e2ee encrypted document with zero trust architecture with my idea of sending over a time-bound (signed url). Obviously one gotchas I didn't consider was that zero-trust means we should not trust the admin user with the url, and instead use edge functions to ensure that the only thing we "trust" the admin with is the binary file.

Although in writing this I came to realize that giving a signed url vs giving a blob is somewhat similar as both lead to an encrypted package that only the client (admin user) can use.

But downloading having a url that anyone can download leads to big problems, especially when kms keys are stored in the browser and can be found using dev tools.

One key is using `URL.createObjectURL(decrypted);` which is session bound. This means that once the browser or tab is closed, the binary file is gone and cleared from memory, or so they say.

--

Yes — **this is a solid, secure E2EE flow**, especially with **AWS KMS client-side decryption** (via AWS Encryption SDK or `aws-kms-encryption` WebAssembly). But there are **two critical security gotchas** to fix.

---

## Your Proposed Flow (Corrected & Hardened)

```
Document Table → path: "documents/123/resume.png"
        ↓
[Admin Browser] → POST /api/view-doc { path }
        ↓
[Edge Function] → createSignedUrl(path, 30s) → return { url }
        ↓
[Browser] → fetch(signedUrl) → get encrypted blob
        ↓
[Browser] → AWS KMS Decrypt (client-side) → plaintext
        ↓
[Browser] → render in <iframe>, <img>, or <video>
```

**This is E2EE** — server never sees plaintext.

---

## Security Fixes (Zero Trust)

### 1. **Never expose signed URL directly to admin**

> **Why?** Admin could share the 30s URL → anyone with link sees file.

**Fix**: **Stream through Edge Function** (proxy):

```ts
// /edge-functions/view-doc.ts
Deno.serve(async (req) => {
  const { path } = await req.json();

  // 1. Generate signed URL (server-side)
  const { data: signed } = await supabase.storage
    .from('documents')
    .createSignedUrl(path, 30);

  // 2. Download encrypted file
  const res = await fetch(signed.signedURL);
  const encrypted = await res.arrayBuffer();

  // 3. Return encrypted blob (no decryption here)
  return new Response(encrypted, {
    headers: {
      'Content-Type': 'application/octet-stream',
      'X-File-Ext': path.split('.').pop() || '',
      'Cache-Control': 'no-store',
    },
  });
});
```

Frontend:

```ts
const res = await fetch('/api/view-doc', {
  method: 'POST',
  body: JSON.stringify({ path }),
});
const encryptedBlob = await res.blob();
```

→ Now **only the admin’s browser** gets the file. No sharable URL.

---

### 2. **Client-side KMS Decryption (Safe & Works in Browser)**

Use **AWS Encryption SDK for JavaScript (Browser)**:

```html
<script src="https://cdn.jsdelivr.net/npm/amazon-crypto-sdk@1.0.0/dist/browser/index.js"></script>
```

```ts
import { KmsKeyringBrowser } from 'amazon-crypto-sdk';

async function decryptFile(encryptedBlob: Blob): Promise<Blob> {
  const keyring = new KmsKeyringBrowser({
    generatorKeyId: 'arn:aws:kms:region:account:key/master-key',
    keyIds: ['arn:aws:kms:region:account:key/data-key-1'],
    client: new AWS.KMS({ region: 'ap-northeast-1' }), // uses browser credentials
  });

  const { plaintext } = await decrypt(
    keyring,
    new Uint8Array(await encryptedBlob.arrayBuffer())
  );
  return new Blob([plaintext], { type: res.headers.get('Content-Type') || '' });
}
```

> **No npm needed** — CDN works in Next.js.

---

## Final Render (Pure Browser)

```ts
const decrypted = await decryptFile(encryptedBlob);
const url = URL.createObjectURL(decrypted);

const ext = res.headers.get('X-File-Ext');
if (['pdf'].includes(ext)) {
  iframe.src = url;
} else if (['jpg', 'jpeg', 'png', 'heic'].includes(ext)) {
  const img = document.createElement('img');
  img.src = url;
  modal.appendChild(img);
}
```

---

## iPhone HEIC? → **Convert on Upload (Client-Side)**

Since you want **E2EE**, convert **before encryption**:

```ts
// On upload (student device)
async function convertHeicToJpeg(file: File): Promise<File> {
  if (!file.type.includes('heic')) return file;

  const img = await createImageBitmap(file);
  const canvas = document.createElement('canvas');
  canvas.width = img.width;
  canvas.height = img.height;
  canvas.getContext('2d')?.drawImage(img, 0, 0);

  return new Promise((resolve) => {
    canvas.toBlob(
      (blob) => {
        resolve(
          new File([blob!], file.name.replace(/\.heic$/i, '.jpg'), {
            type: 'image/jpeg',
          })
        );
      },
      'image/jpeg',
      0.9
    );
  });
}
```

→ Then encrypt & upload the **JPEG**.

---

## Summary: Best E2EE "View" Flow

| Step                            | Where          | Secure?    |
| ------------------------------- | -------------- | ---------- |
| 1. Get path from DB             | Browser        | Yes (RLS)  |
| 2. Request via Edge Function    | Browser → Edge | Yes        |
| 3. Edge → Signed URL → Download | Edge only      | Yes        |
| 4. Return encrypted blob        | Edge → Browser | Yes        |
| 5. Decrypt with AWS KMS         | Browser only   | Yes (E2EE) |
| 6. Render in `<iframe>`/`<img>` | Browser        | Yes        |

---

**Pros**:

- Full E2EE
- No server plaintext
- Works with HEIC (convert on upload)
- No sharable links
- No npm (CDN only)

**Want me to write**:

- Full Next.js `/api/view-doc` route?
- Upload + HEIC convert + encrypt flow?
- KMS key management tips?

Let me know!
