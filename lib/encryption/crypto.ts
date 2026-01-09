"use client";

import { SupabaseClient } from "@supabase/supabase-js";

/**
 * Fetch system encryption key from the server
 * The server retrieves it from environment variables and returns it to authenticated clients
 * The key is stored as a base64-encoded 256-bit AES key
 */
export async function fetchSystemEncryptionKey(
  supabase?: SupabaseClient // Optional parameter for backwards compatibility
): Promise<CryptoKey> {
  try {
    const response = await fetch("/api/encryption/key", {
      method: "GET",
      credentials: "include", // Include auth cookies
    });

    if (!response.ok) {
      throw new Error(`Server returned ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();

    if (!data.key) {
      throw new Error("No encryption key returned from server");
    }

    // Decode the base64 key
    const binaryString = atob(data.key);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }

    // Import the key for crypto operations
    return crypto.subtle.importKey(
      "raw",
      bytes.buffer,
      { name: "AES-GCM", length: 256 },
      false, // Non-extractable for security
      ["encrypt", "decrypt"]
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    throw new Error(`Failed to fetch encryption key: ${message}`);
  }
}

/**
 * Encrypt a file buffer using AES-GCM
 * Returns encrypted data and IV (initialization vector)
 * The IV should be prepended to the encrypted data for storage
 */
export async function encryptFile(
  fileBuffer: ArrayBuffer,
  key: CryptoKey
): Promise<{ encryptedData: ArrayBuffer; iv: Uint8Array }> {
  // Generate random 12-byte IV
  const iv = crypto.getRandomValues(new Uint8Array(12));

  // Encrypt using AES-GCM
  const encryptedData = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    fileBuffer
  );

  return { encryptedData, iv };
}

/**
 * Decrypt a file buffer
 */
export async function decryptFile(
  encryptedBuffer: ArrayBuffer,
  iv: Uint8Array,
  key: CryptoKey
): Promise<ArrayBuffer> {
  return crypto.subtle.decrypt(
    { name: "AES-GCM", iv: iv as BufferSource },
    key,
    encryptedBuffer
  );
}

/**
 * Encrypt JSON data
 * Returns base64-encoded encrypted data and base64-encoded IV
 */
export async function encryptJSON(
  data: Record<string, any>,
  key: CryptoKey
): Promise<{ encryptedData: string; iv: string }> {
  // Serialize to JSON
  const jsonString = JSON.stringify(data);
  const encoder = new TextEncoder();
  const dataBuffer = encoder.encode(jsonString);

  // Generate random 12-byte IV
  const iv = crypto.getRandomValues(new Uint8Array(12));

  // Encrypt using AES-GCM
  const encryptedData = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    dataBuffer
  );

  // Encode as base64 for storage
  const encryptedArray = new Uint8Array(encryptedData);
  const encryptedString = String.fromCharCode.apply(null, Array.from(encryptedArray));
  const encryptedBase64 = btoa(encryptedString);

  const ivString = String.fromCharCode.apply(null, Array.from(iv));
  const ivBase64 = btoa(ivString);

  return { encryptedData: encryptedBase64, iv: ivBase64 };
}

/**
 * Decrypt JSON data
 */
export async function decryptJSON(
  encryptedData: string,
  iv: string,
  key: CryptoKey
): Promise<Record<string, any>> {
  // Decode from base64
  const encryptedBinary = atob(encryptedData);
  const encryptedArray = new Uint8Array(encryptedBinary.length);
  for (let i = 0; i < encryptedBinary.length; i++) {
    encryptedArray[i] = encryptedBinary.charCodeAt(i);
  }

  const ivBinary = atob(iv);
  const ivArray = new Uint8Array(ivBinary.length);
  for (let i = 0; i < ivBinary.length; i++) {
    ivArray[i] = ivBinary.charCodeAt(i);
  }

  // Decrypt using AES-GCM
  const decryptedData = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: ivArray },
    key,
    encryptedArray.buffer
  );

  // Decode from UTF-8
  const decoder = new TextDecoder();
  const jsonString = decoder.decode(decryptedData);

  return JSON.parse(jsonString);
}

/**
 * Import a base64-encoded key string to CryptoKey
 * Used for server-side operations if needed in the future
 */
export async function importKey(base64Key: string): Promise<CryptoKey> {
  const binaryString = atob(base64Key);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }

  return crypto.subtle.importKey(
    "raw",
    bytes.buffer,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}
