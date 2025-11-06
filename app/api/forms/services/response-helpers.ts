export function createErrorResponse(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

export function createSuccessResponse(data: unknown, status: number = 200) {
  return Response.json(data, { status });
}

export function validateCreateFormRequest(formType: string, title: string) {
  if (!formType || !title) {
    return "Form type and title are required";
  }
  return null;
}
