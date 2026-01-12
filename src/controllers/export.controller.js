import XLSX from "xlsx";
import Domain from "../models/domain.model.js";
import { asyncHandler } from "../utils/AsyncHandler.js";


export const exportDomains = asyncHandler(async (req, res) => {
  const domains = await Domain.find().populate("company", "name").lean();

  const data = domains.map((domain) => ({
    "Domain Name": domain.domainName,
    Registrar: domain.registrar || "",
    "Registration Date": domain.registrationDate
      ? new Date(domain.registrationDate).toISOString().split("T")[0]
      : "",
    "Expiry Date": domain.expiryDate
      ? new Date(domain.expiryDate).toISOString().split("T")[0]
      : "",
    Status: domain.status,
    Company: domain.company?.name || "",
    Tags: domain.tags?.join(", ") || "",
    "Renewal Link": domain.renewalLink || "",
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Domains");

  // Set column widths
  worksheet["!cols"] = [
    { wch: 30 }, // Domain Name
    { wch: 20 }, // Registrar
    { wch: 15 }, // Registration Date
    { wch: 15 }, // Expiry Date
    { wch: 10 }, // Status
    { wch: 20 }, // Company
    { wch: 20 }, // Tags
    { wch: 40 }, // Renewal Link
  ];

  const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });

  res.setHeader(
    "Content-Disposition",
    `attachment; filename=domains_export_${Date.now()}.xlsx`
  );
  res.setHeader(
    "Content-Type",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  );

  res.send(buffer);
});
