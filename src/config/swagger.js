import swaggerJsdoc from "swagger-jsdoc";

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Domain Management API",
      version: "1.0.0",
      description: `
A production-ready RESTful API for managing domain registrations, users, and automated expiry alerts.

## Features
- JWT-based authentication (HTTP-only cookies)
- Role-based access control (Admin / User)
- Domain lifecycle tracking with automated alerts
- WHOIS lookup integration
- Bulk import/export via Excel
- Rate limiting & input validation

## Authentication
Most endpoints require authentication. Use \`POST /api/auth/login\` to authenticate.
The JWT token is automatically stored in an HTTP-only cookie.

## Rate Limits
- General API: 100 requests per 15 minutes
- Authentication: 5 attempts per 15 minutes
- File uploads: 10 per hour
      `,
      contact: {
        name: "Kushagra Pansari",
      },
      license: {
        name: "ISC",
      },
    },
    servers: [
      {
        url: "http://localhost:3000",
        description: "Development server",
      },
    ],
    components: {
      securitySchemes: {
        cookieAuth: {
          type: "apiKey",
          in: "cookie",
          name: "token",
          description: "JWT token stored in HTTP-only cookie after login",
        },
      },
      schemas: {
        Error: {
          type: "object",
          properties: {
            success: { type: "boolean", example: false },
            message: { type: "string", example: "Error message" },
            errors: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  field: { type: "string" },
                  message: { type: "string" },
                },
              },
            },
          },
        },
        Success: {
          type: "object",
          properties: {
            success: { type: "boolean", example: true },
            message: { type: "string" },
            data: { type: "object" },
          },
        },
        User: {
          type: "object",
          properties: {
            _id: { type: "string", example: "507f1f77bcf86cd799439011" },
            name: { type: "string", example: "John Doe" },
            email: { type: "string", format: "email" },
            role: { type: "string", enum: ["admin", "user"] },
            company: { type: "string" },
            phone: { type: "string" },
            isActive: { type: "boolean" },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
          },
        },
        Domain: {
          type: "object",
          properties: {
            _id: { type: "string" },
            domainName: { type: "string", example: "example.com" },
            registrar: { type: "string", example: "GoDaddy" },
            registrationDate: { type: "string", format: "date" },
            expiryDate: { type: "string", format: "date" },
            company: { type: "string" },
            tags: { type: "array", items: { type: "string" } },
            renewalLink: { type: "string", format: "uri" },
            status: { type: "string", enum: ["active", "expiring", "expired"] },
          },
        },
        Company: {
          type: "object",
          properties: {
            _id: { type: "string" },
            name: { type: "string", example: "Acme Corp" },
            contactEmail: { type: "string", format: "email" },
          },
        },
        LoginRequest: {
          type: "object",
          required: ["email", "password"],
          properties: {
            email: { type: "string", format: "email", example: "admin@example.com" },
            password: { type: "string", format: "password", example: "password123" },
          },
        },
        CreateUserRequest: {
          type: "object",
          required: ["name", "email", "password", "company"],
          properties: {
            name: { type: "string", minLength: 2, maxLength: 100 },
            email: { type: "string", format: "email" },
            password: { type: "string", minLength: 8 },
            company: { type: "string", description: "Company ObjectId" },
            phone: { type: "string" },
          },
        },
        CreateAdminRequest: {
          type: "object",
          required: ["name", "email", "password"],
          properties: {
            name: { type: "string", minLength: 2, maxLength: 100 },
            email: { type: "string", format: "email" },
            password: { type: "string", minLength: 8 },
            phone: { type: "string" },
          },
        },
        CreateDomainRequest: {
          type: "object",
          required: ["domainName", "expiryDate"],
          properties: {
            domainName: { type: "string", example: "example.com" },
            registrar: { type: "string" },
            registrationDate: { type: "string", format: "date" },
            expiryDate: { type: "string", format: "date" },
            tags: { type: "string", description: "Comma-separated tags" },
            renewalLink: { type: "string", format: "uri" },
            company: { type: "string" },
          },
        },
        CreateCompanyRequest: {
          type: "object",
          required: ["name", "contactEmail"],
          properties: {
            name: { type: "string" },
            contactEmail: { type: "string", format: "email" },
          },
        },
        WhoisRequest: {
          type: "object",
          required: ["domain"],
          properties: {
            domain: { type: "string", example: "google.com" },
          },
        },
        Pagination: {
          type: "object",
          properties: {
            page: { type: "integer" },
            limit: { type: "integer" },
            total: { type: "integer" },
            pages: { type: "integer" },
          },
        },
      },
    },
    tags: [
      { name: "Authentication", description: "User authentication endpoints" },
      { name: "Domains", description: "Domain management endpoints" },
      { name: "Admin", description: "Admin dashboard" },
      { name: "Admin - Companies", description: "Company management (Admin only)" },
      { name: "Admin - Users", description: "User management (Admin only)" },
      { name: "Admin - Domains", description: "Domain import/export (Admin only)" },
    ],
  },
  apis: ["./src/routes/*.js"],
};

export const swaggerSpec = swaggerJsdoc(options);
