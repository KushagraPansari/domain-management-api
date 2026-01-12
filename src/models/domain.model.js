import mongoose from "mongoose";

const domainSchema = new mongoose.Schema(
  {
    domainName: {
      type: String,
      required: true,
      unique: true,
    },

    registrar: {
      type: String,
      required: true,
    },

    registrationDate: {
      type: Date,
      required: true,
    },

    expiryDate: {
      type: Date,
      required: true,
    },

    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      required: true,
    },
    tags: [String],
    renewalLink: String,
    status: {
      type: String,
      enum: ["active", "expiring", "expired"],
      default: "active",
    },
    notifiedStages: {
      type: [Number],
      default: [],
    },
  },
  { timestamps: true }
);

const Domain = mongoose.model("Domain", domainSchema);
export default Domain;
