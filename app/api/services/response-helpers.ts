export function createErrorResponse(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

export function createSuccessResponse(data: unknown, status: number = 200) {
  return Response.json(data, { status });
}
