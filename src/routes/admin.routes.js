import express from "express";
import { isLoggedIn, isAdmin } from "../middleware/auth.middleware.js";
import {
  validateBody,
  validateParams,
} from "../middleware/validate.middleware.js";
import {
  createCompanySchema,
  createUserSchema,
  createAdminSchema,
  updateUserSchema,
  mongoIdSchema,
} from "../validators/schemas.js";
import { uploadLimiter } from "../middleware/rateLimiter.middleware.js";
import { upload } from "../middleware/upload.middleware.js";

import {
  getCompanies,
  getCompany,
  createCompany,
  updateCompany,
  deleteCompany,
  getUsers,
  getUser,
  createUser,
  createAdmin,
  updateUser,
  deleteUser,
  getDashboardStats,
} from "../controllers/admin.controller.js";

import { importDomains } from "../controllers/upload.controller.js";
import { exportDomains } from "../controllers/export.controller.js";

const router = express.Router();

// All routes require authentication and admin role
router.use(isLoggedIn, isAdmin);

// ====== dashboard ======

/**
 * @swagger
 * /api/admin/stats:
 *   get:
 *     summary: Get admin dashboard statistics
 *     tags: [Admin]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Dashboard statistics
 *       403:
 *         description: Admin access required
 */
router.get("/stats", getDashboardStats);

// ====== COMPANIES ======

/**
 * @swagger
 * /api/admin/companies:
 *   get:
 *     summary: Get all companies
 *     tags: [Admin - Companies]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: List of companies
 */
router.get("/companies", getCompanies);

/**
 * @swagger
 * /api/admin/companies/{id}:
 *   get:
 *     summary: Get single company
 *     tags: [Admin - Companies]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Company details with stats
 *       404:
 *         description: Company not found
 */
router.get("/companies/:id", validateParams(mongoIdSchema), getCompany);

/**
 * @swagger
 * /api/admin/companies:
 *   post:
 *     summary: Create a company
 *     tags: [Admin - Companies]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateCompanyRequest'
 *     responses:
 *       201:
 *         description: Company created
 *       409:
 *         description: Company already exists
 */
router.post("/companies", validateBody(createCompanySchema), createCompany);

/**
 * @swagger
 * /api/admin/companies/{id}:
 *   put:
 *     summary: Update a company
 *     tags: [Admin - Companies]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Company updated
 */
router.put("/companies/:id", validateParams(mongoIdSchema), updateCompany);

/**
 * @swagger
 * /api/admin/companies/{id}:
 *   delete:
 *     summary: Delete a company
 *     tags: [Admin - Companies]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Company deleted
 *       400:
 *         description: Cannot delete company with associated users/domains
 */
router.delete("/companies/:id", validateParams(mongoIdSchema), deleteCompany);

// ====== USERS ======

/**
 * @swagger
 * /api/admin/users:
 *   get:
 *     summary: Get all users
 *     tags: [Admin - Users]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: query
 *         name: company
 *         schema:
 *           type: string
 *       - in: query
 *         name: role
 *         schema:
 *           type: string
 *           enum: [admin, user]
 *       - in: query
 *         name: isActive
 *         schema:
 *           type: boolean
 *     responses:
 *       200:
 *         description: List of users
 */
router.get("/users", getUsers);

/**
 * @swagger
 * /api/admin/users/{id}:
 *   get:
 *     summary: Get single user
 *     tags: [Admin - Users]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: User details
 *       404:
 *         description: User not found
 */
router.get("/users/:id", validateParams(mongoIdSchema), getUser);

/**
 * @swagger
 * /api/admin/users:
 *   post:
 *     summary: Create a user
 *     tags: [Admin - Users]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateUserRequest'
 *     responses:
 *       201:
 *         description: User created
 *       409:
 *         description: User already exists
 */
router.post("/users", validateBody(createUserSchema), createUser);

/**
 * @swagger
 * /api/admin/users/{id}:
 *   put:
 *     summary: Update a user
 *     tags: [Admin - Users]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: User updated
 */
router.put(
  "/users/:id",
  validateParams(mongoIdSchema),
  validateBody(updateUserSchema),
  updateUser
);

/**
 * @swagger
 * /api/admin/users/{id}:
 *   delete:
 *     summary: Delete a user
 *     tags: [Admin - Users]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: User deleted
 *       400:
 *         description: Cannot delete own account
 */
router.delete("/users/:id", validateParams(mongoIdSchema), deleteUser);

// ====== ADMINS ======

/**
 * @swagger
 * /api/admin/admins:
 *   post:
 *     summary: Create an admin (no company needed)
 *     tags: [Admin - Users]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateAdminRequest'
 *     responses:
 *       201:
 *         description: Admin created
 *       409:
 *         description: User already exists
 */
router.post("/admins", validateBody(createAdminSchema), createAdmin);

// ====== DOMAIN IMPORT/EXPORT ======

/**
 * @swagger
 * /api/admin/domains/import:
 *   post:
 *     summary: Bulk import domains from Excel
 *     tags: [Admin - Domains]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - file
 *               - companyId
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *               companyId:
 *                 type: string
 *     responses:
 *       200:
 *         description: Import results
 *       429:
 *         description: Upload rate limit exceeded
 */
router.post(
  "/domains/import",
  uploadLimiter,
  upload.single("file"),
  importDomains
);

/**
 * @swagger
 * /api/admin/domains/export:
 *   get:
 *     summary: Export all domains to Excel
 *     tags: [Admin - Domains]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Excel file download
 *         content:
 *           application/vnd.openxmlformats-officedocument.spreadsheetml.sheet:
 *             schema:
 *               type: string
 *               format: binary
 */
router.get("/domains/export", exportDomains);

export default router;
