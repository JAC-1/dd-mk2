'use client';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { DocumentFile } from '@/lib/api/documents';
import { Check, X as DeclineIcon, FileText, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface DocumentViewerDialogProps {
  document: DocumentFile | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAccept: (documentId: string) => void;
  onDecline: (documentId: string, reason: string) => void;
}

export function DocumentViewerDialog({
  document,
  open,
  onOpenChange,
  onAccept,
  onDecline,
}: DocumentViewerDialogProps) {
  const [declineReason, setDeclineReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [documentUrl, setDocumentUrl] = useState<string>('');
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // Load document when modal opens
  useEffect(() => {
    if (open && document?.blobPath) {
      loadDocument();
    }

    // Cleanup on unmount or close
    return () => {
      if (documentUrl) {
        URL.revokeObjectURL(documentUrl);
        setDocumentUrl('');
      }
    };
  }, [open, document]);

  const loadDocument = async () => {
    if (!document?.blobPath) return;

    try {
      setLoading(true);

      // TODO: Replace with actual API endpoint when implemented
      const response = await fetch('/api/admin/documents/view', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ blobPath: document.blobPath }),
      });

      if (!response.ok) {
        throw new Error('Failed to load document');
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      setDocumentUrl(url);
    } catch (error) {
      console.error('Error loading document:', error);
      // TODO: Handle error state
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    // Cleanup object URL
    if (documentUrl) {
      URL.revokeObjectURL(documentUrl);
      setDocumentUrl('');
    }
    setDeclineReason('');
    onOpenChange(false);
  };

  const handleAccept = () => {
    if (document) {
      onAccept(document.id);
      handleClose();
    }
  };

  const handleDecline = () => {
    if (document && declineReason.trim()) {
      onDecline(document.id, declineReason.trim());
      handleClose();
    }
  };

  const isValidFileType = (blobPath: string) => {
    const extension = blobPath.toLowerCase().split('.').pop();
    return ['pdf', 'png', 'jpg', 'jpeg'].includes(extension || '');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-[90vw] max-h-[90vh] w-full h-full bg-white p-0"
        onEscapeKeyDown={handleClose}
        onPointerDownOutside={handleClose}
      >
        <DialogHeader className="p-4 border-b">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              <DialogTitle className="text-lg font-semibold">
                {document
                  ? `${document.documentType} - ${document.student.firstName} ${document.student.lastName}`
                  : 'Document Viewer'}
              </DialogTitle>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClose}
              className="h-8 w-8 p-0"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>

        <div className="flex-1 p-4 h-full">
          <div className="grid grid-cols-1 xl:grid-cols-4 gap-4 h-full">
            {/* Document Viewer */}
            <div className="xl:col-span-3 bg-gray-100 rounded-lg overflow-hidden">
              {loading && (
                <div className="flex items-center justify-center h-full">
                  <div className="text-center">
                    <div className="animate-spin inline-block w-8 h-8 border-4 border-current border-t-transparent text-blue-600 rounded-full mb-2"></div>
                    <p className="text-sm text-gray-600">Loading document...</p>
                  </div>
                </div>
              )}

              {!loading && document?.blobPath && (
                <>
                  {!isValidFileType(document.blobPath) ? (
                    <div className="flex items-center justify-center h-full text-center">
                      <div>
                        <FileText className="mx-auto h-16 w-16 text-gray-400 mb-4" />
                        <p className="text-lg font-medium mb-2">
                          Unsupported File Type
                        </p>
                        <p className="text-sm text-gray-600">
                          Only PNG, JPEG, and PDF files can be viewed in the
                          browser.
                        </p>
                      </div>
                    </div>
                  ) : documentUrl ? (
                    <iframe
                      ref={iframeRef}
                      src={documentUrl}
                      className="w-full h-full min-h-[600px]"
                      title="Document Viewer"
                      sandbox="allow-same-origin"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full text-center">
                      <p className="text-gray-600">Failed to load document</p>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Actions Panel */}
            <div className="xl:col-span-1 flex flex-col gap-4">
              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <h3 className="font-semibold text-lg mb-4">Document Review</h3>

                {document && (
                  <div className="mb-4 space-y-2">
                    <div>
                      <span className="text-sm font-medium text-gray-700">
                        Student:
                      </span>
                      <p className="text-sm">
                        {document.student.firstName} {document.student.lastName}
                      </p>
                      <p className="text-xs text-gray-600">
                        {document.student.email}
                      </p>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-gray-700">
                        Type:
                      </span>
                      <p className="text-sm">{document.documentType}</p>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-gray-700">
                        Status:
                      </span>
                      <span
                        className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                          document.status === 'approved'
                            ? 'bg-green-100 text-green-800'
                            : document.status === 'declined'
                            ? 'bg-red-100 text-red-800'
                            : document.status === 'submitted'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}
                      >
                        {document.status.toUpperCase()}
                      </span>
                    </div>
                  </div>
                )}

                {/* Decline Reason Input */}
                <div className="mb-4">
                  <Label
                    htmlFor="decline-reason"
                    className="text-sm font-medium"
                  >
                    Decline Reason *
                  </Label>
                  <Textarea
                    id="decline-reason"
                    value={declineReason}
                    onChange={(e) => setDeclineReason(e.target.value)}
                    placeholder="Reason for declining this document..."
                    rows={3}
                    className="mt-1"
                  />
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col gap-2">
                  <Button
                    onClick={handleAccept}
                    className="w-full bg-green-600 hover:bg-green-700 text-white"
                  >
                    <Check className="h-4 w-4 mr-2" />
                    Accept Document
                  </Button>
                  <Button
                    onClick={handleDecline}
                    disabled={!declineReason.trim()}
                    variant="destructive"
                    className="w-full"
                  >
                    <DeclineIcon className="h-4 w-4 mr-2" />
                    Decline Document
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
