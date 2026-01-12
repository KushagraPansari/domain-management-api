import cron from "node-cron";
import Domain from "../models/domain.model.js";
import User from "../models/user.model.js";
import { sendEmail } from "../services/email.service.js";
import { sendSms } from "../services/sms.service.js";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

cron.schedule("0 9 * * *", async () => {
  console.log("Cron fired at", new Date().toISOString());

  try {
    const today = new Date();
    const reminderDays = [30, 7, 5, 2, 1, 0];

    const domains = await Domain.find().populate("company");
    console.log("Domains found:", domains.length);

    // get all admins (they receive alerts for ALL domains)
    const admins = await User.find({ role: "admin", isActive: true });

    for (const domain of domains) {
      const expiry = new Date(domain.expiryDate);
      const daysLeft = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));

      console.log(
        "Checking domain:",
        domain.domainName,
        "| Days left:",
        daysLeft
      );

      if (!reminderDays.includes(daysLeft)) continue;

      //already notified once
      if (domain.notifiedStages.includes(daysLeft)) continue;

      if (daysLeft <= 0) domain.status = "expired";
      else if (daysLeft <= 7) domain.status = "expiring";
      else domain.status = "active";

      const message =
        daysLeft <= 0
          ? `Domain "${domain.domainName}" has EXPIRED (${expiry.toDateString()})`
          : `Reminder: Domain "${domain.domainName}" expires in ${daysLeft} day(s) (${expiry.toDateString()})`;

      // get company users (not admins)
      const companyUsers = await User.find({
        company: domain.company._id,
        role: "user",
        isActive: true,
      });

      // combine: company users + all admins
      const usersToNotify = [...companyUsers, ...admins];
      
      // remove duplicates
      const uniqueUsers = usersToNotify.filter(
        (user, index, self) => index === self.findIndex((u) => u._id.toString() === user._id.toString())
      );

      console.log("Users to notify:", uniqueUsers.length);

      for (const user of uniqueUsers) {
        if (user.email && user.email.includes("@")) {
          console.log("Attempting email to:", user.email);

          await sendEmail(
            user.email,
            `CRON ALERT – ${domain.domainName}`,
            message
          );

          await sleep(1500);
        } else {
          console.warn("Skipping invalid email for user:", user._id);
        }

        if (user.phone) {
          console.log("Attempting SMS to:", user.phone);
          await sendSms(user.phone, message);
        }
      }

      domain.notifiedStages.push(daysLeft);
      await domain.save();

      console.log("Notification stage saved for domain:", domain.domainName);
    }
  } catch (error) {
    console.error("Domain expiry cron failed:", error.message);
  }
});
