// MongoDB initialization script
// This runs when the container is first created

db = db.getSiblingDB("domain_management");

// Create collections with validation
db.createCollection("users", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["name", "email", "password", "role"],
      properties: {
        name: {
          bsonType: "string",
          description: "User's full name",
        },
        email: {
          bsonType: "string",
          pattern: "^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$",
          description: "User's email address",
        },
        password: {
          bsonType: "string",
          description: "Hashed password",
        },
        role: {
          enum: ["admin", "user"],
          description: "User role",
        },
      },
    },
  },
});

db.createCollection("companies");
db.createCollection("domains");

// Create indexes
db.users.createIndex({ email: 1 }, { unique: true });
db.domains.createIndex({ domainName: 1 }, { unique: true });
db.domains.createIndex({ expiryDate: 1 });
db.domains.createIndex({ company: 1 });
db.domains.createIndex({ status: 1 });

print("Database initialization completed!");
