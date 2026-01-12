import Domain from "../models/domain.model.js";
import User from "../models/user.model.js";
import { asyncHandler } from "../utils/AsyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { fetchWhoisData } from "../services/whois.service.js";

// Get all domains with filters & pagination
export const getDomains = asyncHandler(async (req, res) => {
  const { status, tag, search, page = 1, limit = 10 } = req.query;

  const filter = {};

  // regular users only see their company's domains
  if (req.user.role !== "admin") {
    filter.company = req.user.company;
  }

  if (status) filter.status = status;
  if (tag) filter.tags = tag;
  if (search) filter.domainName = { $regex: search, $options: "i" };

  const skip = (page - 1) * limit;

  const [domains, total] = await Promise.all([
    Domain.find(filter)
      .populate("company", "name")
      .sort({ expiryDate: 1 })
      .skip(skip)
      .limit(parseInt(limit)),
    Domain.countDocuments(filter),
  ]);

  res.json(
    new ApiResponse(
      200,
      {
        domains,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit),
        },
      },
      "Domains retrieved successfully"
    )
  );
});

// Get single domain
export const getDomain = asyncHandler(async (req, res) => {
  const domain = await Domain.findById(req.params.id).populate("company");

  if (!domain) {
    throw new ApiError(404, "Domain not found");
  }

  // check access
  if (req.user.role !== "admin" && domain.company._id.toString() !== req.user.company.toString()) {
    throw new ApiError(403, "Access denied");
  }

  res.json(new ApiResponse(200, { domain }, "Domain retrieved successfully"));
});

// Create domain
export const createDomain = asyncHandler(async (req, res) => {
  const { domainName, registrar, registrationDate, expiryDate, renewalLink, tags, company } = req.body;

  const existingDomain = await Domain.findOne({ domainName: domainName.toLowerCase() });
  if (existingDomain) {
    throw new ApiError(409, "Domain already exists");
  }

  const domain = await Domain.create({
    domainName: domainName.toLowerCase(),
    registrar,
    registrationDate,
    expiryDate,
    renewalLink,
    tags: tags ? tags.split(",").map((t) => t.trim()) : [],
    company: req.user.role === "admin" ? company : req.user.company,
  });

  await domain.populate("company", "name");

  res.status(201).json(new ApiResponse(201, { domain }, "Domain created successfully"));
});

// update domain
export const updateDomain = asyncHandler(async (req, res) => {
  const { domainName, registrar, registrationDate, expiryDate, renewalLink, tags, company } = req.body;

  let domain = await Domain.findById(req.params.id);
  if (!domain) {
    throw new ApiError(404, "Domain not found");
  }
  // check access
  if (
    req.user.role !== "admin" &&
    domain.company.toString() !== req.user.company.toString()
  ) {
    throw new ApiError(403, "Access denied");
  }

  domain = await Domain.findByIdAndUpdate(
    req.params.id,
    {
      domainName: domainName?.toLowerCase(),
      registrar,
      registrationDate,
      expiryDate,
      renewalLink,
      tags: tags ? tags.split(",").map((t) => t.trim()) : domain.tags,
      company: req.user.role === "admin" ? company : domain.company,
    },
    { new: true, runValidators: true }
  ).populate("company", "name");

  res.json(new ApiResponse(200, { domain }, "Domain updated successfully"));
});

// Delete domaim
export const deleteDomain = asyncHandler(async (req, res) => {
  const domain = await Domain.findById(req.params.id);

  if (!domain) {
    throw new ApiError(404, "Domain not found");
  }

  if ( req.user.role !== "admin" && domain.company.toString() !== req.user.company.toString() ) {
    throw new ApiError(403, "Access denied");
  }

  await Domain.findByIdAndDelete(req.params.id);
  res.json(new ApiResponse(200, null, "Domain deleted successfully"));
});

// WHOIS Lookup
export const whoisLookup = asyncHandler(async (req, res) => {
  const { domain } = req.body;
  const whoisData = await fetchWhoisData(domain);
  res.json(new ApiResponse(200, { whois: whoisData }, "WHOIS data retrieved successfully"));
});


export const getDomainStats = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.user.role !== "admin") {
    filter.company = req.user.company;
  }

  const now = new Date();
  const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  const [total, active, expiring, expired] = await Promise.all([
    Domain.countDocuments(filter),
    Domain.countDocuments({ ...filter, expiryDate: { $gt: sevenDaysFromNow } }),
    Domain.countDocuments({ ...filter, expiryDate: { $gt: now, $lte: sevenDaysFromNow } }),
    Domain.countDocuments({ ...filter, expiryDate: { $lte: now } }),
  ]);

  res.json(new ApiResponse(200, { stats: { total, active, expiring, expired } }, "Domain statistics retrieved"));
});