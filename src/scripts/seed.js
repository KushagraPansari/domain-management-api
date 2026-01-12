import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/domain_management";

mongoose.connect(MONGODB_URI)
  .then(() => console.log(" MongoDB connected"))
  .catch(err => {
    console.error(" MongoDB connection error:", err.message);
    process.exit(1);
  });

// Define schemas inline (to keep the seed script completely independent)
const companySchema = new mongoose.Schema({
  name: { type: String, required: true },
  contactEmail: { type: String, required: true }
}, { timestamps: true });

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  role: { type: String, enum: ["admin", "user"], default: "user" },
  company: { type: mongoose.Schema.Types.ObjectId, ref: "Company" },
  phone: { type: String, default: null },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

const domainSchema = new mongoose.Schema({
  domainName: { type: String, required: true, unique: true },
  registrar: { type: String },
  registrationDate: { type: Date },
  expiryDate: { type: Date, required: true },
  company: { type: mongoose.Schema.Types.ObjectId, ref: "Company", required: true },
  tags: [String],
  renewalLink: String,
  status: { type: String, enum: ["active", "expiring", "expired"], default: "active" },
  notifiedStages: { type: [Number], default: [] }
}, { timestamps: true });

const Company = mongoose.model("Company", companySchema);
const User = mongoose.model("User", userSchema);
const Domain = mongoose.model("Domain", domainSchema);

async function seed() {
  try {
    // Clear existing data
    console.log("\n Clearing existing data...");
    await Company.deleteMany({});
    await User.deleteMany({});
    await Domain.deleteMany({});

    // Create Companies
    console.log(" Creating companies...");
    const companies = await Company.create([
      { name: "Acme Corporation", contactEmail: "contact@acme.com" },
      { name: "TechStart Inc", contactEmail: "hello@techstart.io" },
      { name: "Global Services Ltd", contactEmail: "info@globalservices.com" }
    ]);
    console.log(`  Created ${companies.length} companies`);

    // Create Users
    console.log(" Creating users...");
    const hashedPassword = await bcrypt.hash("password123", 10);
    
    const users = await User.create([
      {
        name: "Admin User",
        email: "admin@test.com",
        password: hashedPassword,
        role: "admin",
        company: null,  // admin has no company
        phone: "+1234567890"
      },
      {
        name: "John Doe",
        email: "john@acme.com",
        password: hashedPassword,
        role: "user",
        company: companies[0]._id
      },
      {
        name: "Jane Smith",
        email: "jane@techstart.io",
        password: hashedPassword,
        role: "user",
        company: companies[1]._id
      }
    ]);
    console.log(`  Created ${users.length} users`);

    console.log(" Creating domains...");
    const now = new Date();
    
    const domains = await Domain.create([
      // Active domains (expire in > 7 days)
      {
        domainName: "acme.com",
        registrar: "GoDaddy",
        registrationDate: new Date("2020-01-15"),
        expiryDate: new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000),
        company: companies[0]._id,
        tags: ["production", "critical"],
        status: "active"
      },
      {
        domainName: "acme-shop.com",
        registrar: "Namecheap",
        registrationDate: new Date("2021-06-01"),
        expiryDate: new Date(now.getTime() + 180 * 24 * 60 * 60 * 1000),
        company: companies[0]._id,
        tags: ["ecommerce"],
        status: "active"
      },
      {
        domainName: "techstart.io",
        registrar: "Google Domains",
        registrationDate: new Date("2022-03-10"),
        expiryDate: new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000), 
        company: companies[1]._id,
        tags: ["production"],
        status: "active"
      },
      
      // Expiring soon (within 7 days)
      {
        domainName: "acme-blog.com",
        registrar: "GoDaddy",
        registrationDate: new Date("2019-05-20"),
        expiryDate: new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000),
        company: companies[0]._id,
        tags: ["blog", "marketing"],
        status: "expiring"
      },
      {
        domainName: "techstart-beta.com",
        registrar: "Namecheap",
        registrationDate: new Date("2023-01-01"),
        expiryDate: new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000),
        company: companies[1]._id,
        tags: ["beta", "testing"],
        status: "expiring"
      },
      
      // Expired
      {
        domainName: "old-project.com",
        registrar: "GoDaddy",
        registrationDate: new Date("2018-01-01"),
        expiryDate: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000),
        company: companies[0]._id,
        tags: ["deprecated"],
        status: "expired"
      },
      {
        domainName: "globalservices.com",
        registrar: "Cloudflare",
        registrationDate: new Date("2015-08-15"),
        expiryDate: new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000),
        company: companies[2]._id,
        tags: ["production", "main"],
        status: "active"
      }
    ]);
    console.log(`  Created ${domains.length} domains`);

    console.log(" SEED COMPLETE!");
    console.log("\n Test Credentials:");
    console.log("   Admin: admin@test.com / password123");
    console.log("   User:  john@acme.com / password123");
    console.log("   User:  jane@techstart.io / password123");
    console.log("\n Data Created:");
    console.log(`   Companies: ${companies.length}`);
    console.log(`   Users: ${users.length}`);
    console.log(`   Domains: ${domains.length}`);
    console.log(`      -Active: ${domains.filter(d => d.status === 'active').length}`);
    console.log(`      -Expiring: ${domains.filter(d => d.status === 'expiring').length}`);
    console.log(`      -Expired: ${domains.filter(d => d.status === 'expired').length}`);
  } catch (error) {
    console.error(" Seed error:", error.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

seed();
