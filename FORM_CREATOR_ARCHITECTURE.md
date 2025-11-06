# Form Creator - Architecture & Structure

## Overview
The form creator has been refactored into a modular, maintainable architecture following industry best practices with clear separation of concerns.

## Directory Structure

```
/app
  /api
    /forms
      /services
        - auth-service.ts       (Authentication logic)
        - form-service.ts       (Database operations)
        - response-helpers.ts   (HTTP response utilities)
      - route.ts                (API endpoint handlers)

/components
  /forms
    /form-creator
      - form-creator.tsx        (Main component - orchestration)
      - metadata-editor.tsx     (Form title/description/type)
      - section-editor.tsx      (Section management)
      - field-editor.tsx        (Field management)
      - json-preview.tsx        (Live JSON preview)
      - index.ts                (Barrel export)
    - index.ts                  (Barrel export)

/lib
  /api
    - forms.ts                  (Client-side API calls)

/types
  - form.ts                     (TypeScript interfaces)

/app/form-creator
  - page.tsx                    (Page component)
```

## Component Architecture

### Form Creator Components (Modular & Reusable)

#### 1. **FormCreator** (`form-creator.tsx`)
- **Purpose**: Main orchestrator component
- **Responsibilities**:
  - State management for entire form
  - Event handlers delegation
  - Form submission logic
  - Layout and composition
- **Props**: None (manages all state internally)

#### 2. **FormMetadataEditor** (`metadata-editor.tsx`)
- **Purpose**: Edit form basic information
- **Responsibilities**:
  - Form type input
  - Form title input
  - Form description input
- **Props**:
  - `formType`, `formTitle`, `formDescription` (values)
  - `onFormTypeChange`, `onFormTitleChange`, `onFormDescriptionChange` (handlers)

#### 3. **FormSectionEditor** (`section-editor.tsx`)
- **Purpose**: Edit individual sections
- **Responsibilities**:
  - Section title/description input
  - Field management for section
  - Add/remove section
- **Props**:
  - `section` (FormSection data)
  - `sectionIndex` (position)
  - Update/add/remove handlers

#### 4. **FormFieldEditor** (`field-editor.tsx`)
- **Purpose**: Edit individual fields
- **Responsibilities**:
  - Field properties (title, subtitle, label, type)
  - Required checkbox
  - Delete field button
- **Props**:
  - `field` (FormField data)
  - `sectionIndex`, `fieldIndex` (positions)
  - Update/remove handlers

#### 5. **JsonPreview** (`json-preview.tsx`)
- **Purpose**: Display live JSON preview
- **Responsibilities**:
  - Render formatted JSON
  - Sticky positioning
  - Scrollable container
- **Props**:
  - `formData` (complete form structure)

### API Architecture (Clean & Separated)

#### Route Handler (`/app/api/forms/route.ts`)
- **POST**: Create new form
- **GET**: Retrieve user's forms
- Uses service layer for business logic

#### Auth Service (`auth-service.ts`)
- `authenticateUser()`: Gets current user from Supabase

#### Form Service (`form-service.ts`)
- `getAdminByEmail(email)`: Fetch admin record
- `createFormRecord(...)`: Insert form to database
- `getAdminForms(adminId)`: Fetch user's forms

#### Response Helpers (`response-helpers.ts`)
- `createErrorResponse()`: Consistent error responses
- `createSuccessResponse()`: Consistent success responses
- `validateCreateFormRequest()`: Input validation

### Client API (`/lib/api/forms.ts`)
- `createForm()`: POST request wrapper
- `fetchForms()`: GET request wrapper
- Handles errors and response parsing

### Types (`/types/form.ts`)
- `FormFieldType`: Union of field types
- `FormField`: Single field interface
- `FormSection`: Section with fields
- `FormData`: Complete form structure
- `CreateFormRequest`: API request interface
- `CreateFormResponse`: API response interface

## Data Flow

### Creating a Form
1. User fills form details and sections/fields
2. JSON preview updates in real-time
3. User clicks "Create Form"
4. `FormCreator` validates required fields
5. `createForm()` API call triggered
6. API route receives request
7. Auth service authenticates user
8. Form service creates database record
9. Response returns to client
10. Form resets on success

### Form Structure (JSON)
```json
{
  "title": "Student Application",
  "description": "Apply to our program",
  "sections": [
    {
      "id": "uuid",
      "title": "Personal Info",
      "description": "Your basic information",
      "fields": [
        {
          "id": "uuid",
          "title": "Full Name",
          "subtitle": "As it appears on your ID",
          "label": "name",
          "type": "shortanswer",
          "required": true
        }
      ]
    }
  ]
}
```

## Benefits of This Architecture

✅ **Separation of Concerns**: Each component/service has single responsibility  
✅ **Reusability**: Components can be used independently  
✅ **Testability**: Each piece can be unit tested  
✅ **Maintainability**: Easy to locate and update code  
✅ **Scalability**: Easy to add new features (e.g., edit/delete forms)  
✅ **Type Safety**: Full TypeScript coverage  
✅ **API Security**: Auth validation at route level  
✅ **Error Handling**: Consistent error responses  

## Key Features

- ✅ Multiple sections per form
- ✅ Multiple fields per section
- ✅ Real-time JSON preview
- ✅ Field type selection (4 types)
- ✅ Required field marking
- ✅ Add/remove sections and fields
- ✅ Form validation
- ✅ Error display
- ✅ Loading states
- ✅ User authentication
- ✅ Database persistence

## Future Enhancements

- [ ] Edit existing forms
- [ ] Delete forms
- [ ] Form versioning
- [ ] Field options management (for checkboxes/dropdowns)
- [ ] Form templates
- [ ] Duplicate form
- [ ] Form sharing
- [ ] Analytics on form submissions
