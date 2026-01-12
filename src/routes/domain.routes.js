import express from "express";
import { isLoggedIn } from "../middleware/auth.middleware.js";
import {
  validateBody,
  validateParams,
} from "../middleware/validate.middleware.js";
import {
  createDomainSchema,
  updateDomainSchema,
  whoisLookupSchema,
  mongoIdSchema,
} from "../validators/schemas.js";
import {
  getDomains,
  getDomain,
  createDomain,
  updateDomain,
  deleteDomain,
  whoisLookup,
  getDomainStats,
} from "../controllers/domain.controller.js";

const router = express.Router();

/**
 * @swagger
 * /api/domains:
 *   get:
 *     summary: Get all domains for current user
 *     tags: [Domains]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [active, expiring, expired]
 *       - in: query
 *         name: tag
 *         schema:
 *           type: string
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: List of domains with pagination
 */
router.get("/", isLoggedIn, getDomains);

/**
 * @swagger
 * /api/domains/stats:
 *   get:
 *     summary: Get domain statistics
 *     tags: [Domains]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Domain statistics
 */
router.get("/stats", isLoggedIn, getDomainStats);

/**
 * @swagger
 * /api/domains/whois:
 *   post:
 *     summary: WHOIS lookup for a domain
 *     tags: [Domains]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/WhoisRequest'
 *     responses:
 *       200:
 *         description: WHOIS data
 */
router.post("/whois", isLoggedIn, validateBody(whoisLookupSchema), whoisLookup);

/**
 * @swagger
 * /api/domains/{id}:
 *   get:
 *     summary: Get single domain by ID
 *     tags: [Domains]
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
 *         description: Domain details
 *       404:
 *         description: Domain not found
 */
router.get("/:id", isLoggedIn, validateParams(mongoIdSchema), getDomain);

/**
 * @swagger
 * /api/domains:
 *   post:
 *     summary: Create a new domain
 *     tags: [Domains]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateDomainRequest'
 *     responses:
 *       201:
 *         description: Domain created
 *       409:
 *         description: Domain already exists
 */
router.post("/", isLoggedIn, validateBody(createDomainSchema), createDomain);

/**
 * @swagger
 * /api/domains/{id}:
 *   put:
 *     summary: Update a domain
 *     tags: [Domains]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateDomainRequest'
 *     responses:
 *       200:
 *         description: Domain updated
 *       404:
 *         description: Domain not found
 */
router.put(
  "/:id",
  isLoggedIn,
  validateParams(mongoIdSchema),
  validateBody(updateDomainSchema),
  updateDomain
);

/**
 * @swagger
 * /api/domains/{id}:
 *   delete:
 *     summary: Delete a domain
 *     tags: [Domains]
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
 *         description: Domain deleted
 *       404:
 *         description: Domain not found
 */
router.delete("/:id", isLoggedIn, validateParams(mongoIdSchema), deleteDomain);

export default router;
