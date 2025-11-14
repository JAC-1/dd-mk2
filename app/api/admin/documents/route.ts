import { isAdmin } from '@/app/api/services/auth-guard';
import { authenticateUser } from '@/app/api/services/auth-service';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@/app/api/services/response-helpers';
import { getDocumentsDashboard } from './services';

export async function GET(request: Request) {
  try {
    console.log('Starting GET /api/admin/documents');

    // Authenticate user
    const auth = await authenticateUser();
    if ('error' in auth) {
      return createErrorResponse('Unauthorized', 401);
    }

    // Check admin permissions
    if (!isAdmin(auth.userRole)) {
      return createErrorResponse('Forbidden', 403);
    }

    console.log('Fetching documents from database');

    const documents = await getDocumentsDashboard();

    console.log(`Found ${documents.length} documents in database`);

    return createSuccessResponse({
      documents,
    });
  } catch (error) {
    console.error('Error fetching documents:', error);
    return createErrorResponse('Failed to fetch documents', 500);
  }
}
