import Company from "../models/company.model.js";
import User from "../models/user.model.js";
import Domain from "../models/domain.model.js";
import { asyncHandler } from "../utils/AsyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";

// ======== COMPANY CONTROLLERS =========

export const getCompanies = asyncHandler(async (req, res) => {
  const companies = await Company.find().sort({ createdAt: -1 });
  res.json(
    new ApiResponse(200, { companies }, "Companies retrieved successfully")
  );
});


export const getCompany = asyncHandler(async (req, res) => {
  const company = await Company.findById(req.params.id);
  if (!company) {
    throw new ApiError(404, "Company not found");
  }

  const [userCount, domainCount] = await Promise.all([
    User.countDocuments({ company: req.params.id }),
    Domain.countDocuments({ company: req.params.id }),
  ]);

  res.json(
    new ApiResponse(
      200,
      { company, stats: { users: userCount, domains: domainCount } },
      "Company retrieved successfully"
    )
  );
});


export const createCompany = asyncHandler(async (req, res) => {
  const { name, contactEmail } = req.body;

  const existingCompany = await Company.findOne({ name });
  if (existingCompany) {
    throw new ApiError(409, "Company with this name already exists");
  }

  const company = await Company.create({ name, contactEmail });
  res.status(201).json(
    new ApiResponse(201, { company }, "Company created successfully")
  );
});


export const updateCompany = asyncHandler(async (req, res) => {
  const { name, contactEmail } = req.body;

  const company = await Company.findByIdAndUpdate(
    req.params.id,
    { name, contactEmail },
    { new: true, runValidators: true }
  );

  if (!company) throw new ApiError(404, "Company not found");
  res.json(new ApiResponse(200, { company }, "Company updated successfully"));
});


export const deleteCompany = asyncHandler(async (req, res) => {
  const companyId = req.params.id;

  const [userCount, domainCount] = await Promise.all([
    User.countDocuments({ company: companyId }),
    Domain.countDocuments({ company: companyId }),
  ]);

  if (userCount > 0 || domainCount > 0) {
   throw new ApiError(400, `Cannot delete. Company has ${userCount} users and ${domainCount} domains.`);
  }

  const company = await Company.findByIdAndDelete(companyId);
  if (!company) throw new ApiError(404, "Company not found");

  res.json(new ApiResponse(200, null, "Company deleted successfully"));
});

// ======== USER CONTROLLERS ========

export const getUsers = asyncHandler(async (req, res) => {
  const { company, role, isActive } = req.query;

  const filter = {};
  if (company) filter.company = company;
  if (role) filter.role = role;
  if (isActive !== undefined) filter.isActive = isActive === "true";

  const users = await User.find(filter)
    .select("-password")
    .populate("company", "name")
    .sort({ createdAt: -1 });

  res.json(new ApiResponse(200, { users }, "Users retrieved successfully"));
});


export const getUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id)
    .select("-password")
    .populate("company", "name");

  if (!user) throw new ApiError(404, "User not found");
  res.json(new ApiResponse(200, { user }, "User retrieved successfully"));
});


export const createUser = asyncHandler(async (req, res) => {
  const { name, email, password, company, phone} = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ApiError(409, "User with this email already exists");
  }
  // verify company exists
  const companyExists = await Company.findById(company);
  if (!companyExists) {
    throw new ApiError(404, "Company not found");
  }
  const user = await User.create({
    name,
    email,
    password,
    company,
    phone: phone || null,
    role: "user",
  }); 

  const userResponse = await User.findById(user._id)
    .select("-password")
    .populate("company", "name");

  res.status(201).json(new ApiResponse(201, { user: userResponse }, "User created successfully"));
});

 // create admin (no company)
export const createAdmin = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    throw new ApiError(409, "User with this email already exists");
  }

  const user = await User.create({
    name,
    email,
    password,
    phone: phone || null,
    role: "admin",
    company: null,
  });

  const userResponse = await User.findById(user._id).select("-password");

  res.status(201).json(new ApiResponse(201, { user: userResponse }, "Admin created"));
});


export const updateUser = asyncHandler(async (req, res) => {
  const { name, email, company, phone, role, isActive } = req.body;

  const user = await User.findByIdAndUpdate(
    req.params.id,
    { name, email, company, phone, role, isActive },
    { new: true, runValidators: true }
  )
    .select("-password")
    .populate("company", "name");

  if (!user) throw new ApiError(404, "User not found");
  res.json(new ApiResponse(200, { user }, "User updated successfully"));
});


export const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) throw new ApiError(404, "User not found");
  // cant delete yourself
  if (user._id.toString() === req.user.id) {
    throw new ApiError(400, "Cannot delete your own account");
  }

  await User.findByIdAndDelete(req.params.id);
  res.json(new ApiResponse(200, null, "User deleted successfully"));
});

// ======= DASHBOARD ======

export const getDashboardStats = asyncHandler(async (req, res) => {
  const now = new Date();
  const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  const [totalCompanies,totalUsers,activeUsers,totalDomains,activeDomains,expiringDomains,expiredDomains,] = 
  await Promise.all([
    Company.countDocuments(),
    User.countDocuments(),
    User.countDocuments({ isActive: true }),
    Domain.countDocuments(),
    Domain.countDocuments({ expiryDate: { $gt: sevenDaysFromNow } }),
    Domain.countDocuments({expiryDate: { $gt: now, $lte: sevenDaysFromNow }}),
    Domain.countDocuments({ expiryDate: { $lte: now } }),
  ]);

  res.json(
    new ApiResponse(
      200,
      {
        stats: {
          companies: totalCompanies,
          users: { total: totalUsers, active: activeUsers },
          domains: { total: totalDomains, active: activeDomains, expiring: expiringDomains, expired: expiredDomains },
        },
      }, "Dashboard statistics retrieved"
    )
  );
});
