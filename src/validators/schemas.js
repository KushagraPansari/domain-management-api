import { z } from "zod";

// ============ AUTH SCHEMAS ============

export const loginSchema = z.object({
  email: z
    .string({
      required_error: "Email is required",
    })
    .email("Invalid email format")
    .max(255, "Email too long")
    .trim()
    .toLowerCase(),

  password: z
    .string({
      required_error: "Password is required",
    })
    .min(1, "Password is required")
    .max(128, "Password too long"),
});

// ============ USER SCHEMAS ============

export const createUserSchema = z.object({
  name: z
    .string({
      required_error: "Name is required",
    })
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name too long")
    .trim(),

  email: z
    .string({
      required_error: "Email is required",
    })
    .email("Invalid email format")
    .max(255, "Email too long")
    .trim()
    .toLowerCase(),

  password: z
    .string({
      required_error: "Password is required",
    })
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password too long"),

  company: z
    .string({
      required_error: "Company is required",
    })
    .regex(/^[a-f\d]{24}$/i, "Invalid company ID"),

  phone: z
    .string()
    .regex(/^\+?[1-9]\d{6,14}$/, "Invalid phone number format")
    .optional()
    .nullable(),
});

export const createAdminSchema = z.object({
  name: z
    .string({ required_error: "Name is required" })
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name too long")
    .trim(),
  email: z
    .string({ required_error: "Email is required" })
    .email("Invalid email format")
    .max(255, "Email too long")
    .trim()
    .toLowerCase(),
  password: z
    .string({ required_error: "Password is required" })
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password too long"),
  phone: z
    .string()
    .regex(/^\+?[1-9]\d{6,14}$/, "Invalid phone number format")
    .optional()
    .nullable(),
});

export const updateUserSchema = z.object({
  name: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name too long")
    .trim()
    .optional(),

  email: z
    .string()
    .email("Invalid email format")
    .max(255, "Email too long")
    .trim()
    .toLowerCase()
    .optional(),

  company: z
    .string()
    .regex(/^[a-f\d]{24}$/i, "Invalid company ID")
    .optional(),
});

// ============ COMPANY SCHEMAS ============

export const createCompanySchema = z.object({
  name: z
    .string({
      required_error: "Company name is required",
    })
    .min(2, "Company name must be at least 2 characters")
    .max(200, "Company name too long")
    .trim(),

  contactEmail: z
    .string({
      required_error: "Contact email is required",
    })
    .email("Invalid email format")
    .max(255, "Email too long")
    .trim()
    .toLowerCase(),
});

// ============ DOMAIN SCHEMAS ============

export const createDomainSchema = z.object({
  domainName: z
    .string({
      required_error: "Domain name is required",
    })
    .min(3, "Domain name too short")
    .max(253, "Domain name too long")
    .trim()
    .toLowerCase()
    .regex(
      /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/i,
      "Invalid domain format"
    ),

  registrar: z
    .string()
    .max(200, "Registrar name too long")
    .trim()
    .optional()
    .nullable(),

  registrationDate: z
    .string()
    .refine((val) => !val || !isNaN(Date.parse(val)), {
      message: "Invalid registration date",
    })
    .optional()
    .nullable(),

  expiryDate: z
    .string({
      required_error: "Expiry date is required",
    })
    .refine((val) => !isNaN(Date.parse(val)), {
      message: "Invalid expiry date",
    }),

  renewalLink: z
    .string()
    .url("Invalid URL format")
    .max(500, "URL too long")
    .optional()
    .nullable()
    .or(z.literal("")),

  tags: z
    .string()
    .max(500, "Tags too long")
    .optional()
    .nullable(),

  company: z
    .string()
    .regex(/^[a-f\d]{24}$/i, "Invalid company ID")
    .optional(),

  companyId: z
    .string()
    .regex(/^[a-f\d]{24}$/i, "Invalid company ID")
    .optional(),
});

export const updateDomainSchema = createDomainSchema.partial();

// ============ WHOIS LOOKUP SCHEMA ============

export const whoisLookupSchema = z.object({
  domain: z
    .string({
      required_error: "Domain name is required",
    })
    .min(3, "Domain name too short")
    .max(253, "Domain name too long")
    .trim()
    .toLowerCase(),
});

// ============ MONGO ID PARAM SCHEMA ============

export const mongoIdSchema = z.object({
  id: z.string().regex(/^[a-f\d]{24}$/i, "Invalid ID format"),
});
