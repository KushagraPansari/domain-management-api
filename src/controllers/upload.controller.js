import XLSX from "xlsx";
import Domain from "../models/domain.model.js";
import { asyncHandler } from "../utils/AsyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";


export const importDomains = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, "No file uploaded");
  }

  const { companyId } = req.body;
  if (!companyId) {
    throw new ApiError(400, "Company ID is required");
  }

  const workbook = XLSX.read(req.file.buffer, { type: "buffer" });
  const sheetName = workbook.SheetNames[0];
  const data = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);

  if (data.length === 0) {
    throw new ApiError(400, "Excel file is empty");
  }

  const results = {
    total: data.length,
    inserted: 0,
    skipped: 0,
    errors: [],
  };

  for (const [index, row] of data.entries()) {
    try {
      const {
        domainName,
        registrar,
        registrationDate,
        expiryDate,
        tags,
        renewalLink,
      } = row;

      if (!domainName || !expiryDate) {
        results.skipped++;
        results.errors.push({
          row: index + 2,
          error: "Missing required fields (domainName or expiryDate)",
        });
        continue;
      }

      const existing = await Domain.findOne({
        domainName: domainName.toLowerCase(),
      });
      if (existing) {
        results.skipped++;
        results.errors.push({
          row: index + 2,
          error: `Domain ${domainName} already exists`,
        });
        continue;
      }

      await Domain.create({
        domainName: domainName.toLowerCase(),
        registrar,
        registrationDate: registrationDate
          ? new Date(registrationDate)
          : undefined,
        expiryDate: new Date(expiryDate),
        tags: tags ? tags.split(",").map((t) => t.trim()) : [],
        renewalLink,
        company: companyId,
      });

      results.inserted++;
    } catch (error) {
      results.skipped++;
      results.errors.push({
        row: index + 2,
        error: error.message,
      });
    }
  }

  res.json(
    new ApiResponse(
      200,
      { results },
      `Import completed: ${results.inserted} inserted, ${results.skipped} skipped`
    )
  );
});
