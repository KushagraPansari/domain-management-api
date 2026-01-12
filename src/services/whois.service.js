import axios from "axios";
import { ApiError } from "../utils/ApiError.js";

export const fetchWhoisData = async (domain) => {
  try {
    const response = await axios.post(
      "https://www.whoisxmlapi.com/whoisserver/WhoisService",
      {
        apiKey: process.env.WHOIS_API_KEY,
        domainName: domain,
        outputFormat: "JSON",
      },
      {
        timeout: 120000,
      }
    );

    const record = response.data?.WhoisRecord;

    if (!record) {
      throw new ApiError(404, "WHOIS data not found");
    }

    const formatDate = (date) => (date ? date.split("T")[0] : null);
    return {
      domain,
      registrar: record.registrarName || null,
      registrationDate: formatDate(record.createdDate),
      expiryDate: formatDate(record.expiresDate),
    };
  } catch {
    throw new ApiError(500, "Failed to fetch WHOIS data");
  }
};
