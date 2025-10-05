const mongoose = require("mongoose");
const Admin = require("./models/Admin");
require("./DB/Conn");

const createAdmin = async () => {
  try {
    // Check if admin already exists
    const existingAdmin = await Admin.findOne({ username: "admin" });
    
    if (existingAdmin) {
      console.log("Admin user already exists!");
      console.log("Username: admin");
      console.log("Email: admin@twizzle.com");
      process.exit(0);
    }

    // Create default admin user
    const admin = new Admin({
      username: "admin",
      email: "admin@twizzle.com",
      password: "admin123", // Change this in production!
      role: "super_admin",
      permissions: {
        manageChallenges: true,
        manageUsers: true,
        viewAnalytics: true,
        manageContent: true
      }
    });

    await admin.save();
    
    console.log("✅ Admin user created successfully!");
    console.log("Username: admin");
    console.log("Email: admin@twizzle.com");
    console.log("Password: admin123");
    console.log("⚠️  Please change the password after first login!");
    
  } catch (error) {
    console.error("Error creating admin user:", error);
  } finally {
    process.exit(0);
  }
};

createAdmin();

