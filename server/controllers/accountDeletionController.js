import { User } from "../models/User.js";
import { TrainerProfile } from "../models/TrainerProfile.js";
import { TrainerEventApplication } from "../models/TrainerEventApplication.js";
import { TrainerAssignmentApplication } from "../models/TrainerAssignmentApplication.js";
import { OrganisationMember } from "../models/OrganisationMember.js";
import { CorporateActivity } from "../models/CorporateActivity.js";
import { DeletionRequest } from "../models/DeletionRequest.js";
import { transporter, EMAIL_FROM } from "../config/email.js";

const generateOtp = () => Math.floor(100000 + Math.random() * 900000).toString();

// POST /api/auth/request-delete-otp (Protected: isAuth)
export const requestAccountDeletionOtp = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ error: "User not found." });

    const otp = generateOtp();
    user.otp = otp;
    user.otpExpires = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    await transporter
      .sendMail({
        from: EMAIL_FROM,
        to: user.email,
        subject: `${otp} is your myHRSG account deletion verification code`,
        text: [
          `Hi ${user.name || "Member"},`,
          ``,
          `You requested permanent deletion of your myHRSG account.`,
          `Your confirmation OTP code is: ${otp}`,
          ``,
          `This code expires in 10 minutes. If you did not initiate this request, please secure your account immediately.`,
          ``,
          `– Team myHRSG`,
        ].join("\n"),
      })
      .catch((err) => console.error("Deletion OTP email error:", err));

    res.json({
      message: `A 6-digit verification code has been sent to ${user.email}.`,
    });
  } catch (error) {
    console.error("requestAccountDeletionOtp error:", error);
    res
      .status(500)
      .json({ error: "Failed to send account deletion verification code." });
  }
};

// DELETE /api/auth/account (Protected: isAuth)
// Permanently deletes the user's personal account & trainer records while NEVER deleting parent Organisations
export const deleteMyAccount = async (req, res) => {
  try {
    const { confirmText, otp } = req.body || {};
    if (String(confirmText || "").trim().toUpperCase() !== "DELETE") {
      return res.status(400).json({
        error: 'Please type "DELETE" in confirmation before proceeding.',
      });
    }

    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ error: "User not found." });

    if (!otp || String(otp).trim() !== String(user.otp || "")) {
      return res.status(400).json({
        error: "Invalid verification code. Please check your email and retry.",
      });
    }
    if (!user.otpExpires || user.otpExpires < Date.now()) {
      return res.status(400).json({
        error: "Verification code expired. Please request a fresh code.",
      });
    }

    const userId = user._id;
    const [trainer, corpMemberships] = await Promise.all([
      TrainerProfile.findOne({ userId }),
      OrganisationMember.find({ userId }),
    ]);

    const firstOrgId = corpMemberships?.[0]?.organisationId || null;
    const accountType =
      trainer && corpMemberships.length > 0
        ? "multi_role"
        : trainer
        ? "trainer"
        : corpMemberships.length > 0
        ? "corporate_rep"
        : "individual";

    // Log corporate departure activity cleanly WITHOUT deleting the parent Organisation
    if (corpMemberships.length > 0) {
      await Promise.allSettled(
        corpMemberships.map((m) =>
          CorporateActivity.create({
            organisationId: m.organisationId,
            actorUserId: userId,
            actorName: user.name || "Representative",
            type: "representative_deactivated",
            title: "Representative deleted personal myHRSG account",
            description: `${user.email} removed their personal account. Organisation membership remains intact.`,
            pillar: "networking",
            status: "info",
          })
        )
      );
    }

    // Remove trainer profile & applications if any
    if (trainer) {
      await Promise.all([
        TrainerEventApplication.deleteMany({
          $or: [{ trainerId: trainer._id }, { userId }],
        }),
        TrainerAssignmentApplication.deleteMany({
          $or: [{ trainerId: trainer._id }, { userId }],
        }),
        TrainerProfile.deleteOne({ _id: trainer._id }),
      ]);
    } else {
      await Promise.all([
        TrainerEventApplication.deleteMany({ userId }),
        TrainerAssignmentApplication.deleteMany({ userId }),
      ]);
    }

    // Revoke representative links (parent Organisation untouched) & erase User
    await Promise.all([
      OrganisationMember.deleteMany({ userId }),
      DeletionRequest.create({
        requesterId: userId,
        email: user.email,
        accountType,
        organisationId: firstOrgId,
        timestamp: new Date(),
        status: "completed",
        retentionBasis:
          corpMemberships.length > 0
            ? "Personal user & representative access deleted; parent Organisation and other representatives preserved."
            : "Personal profile and credentials permanently erased per user deletion request.",
      }),
      User.deleteOne({ _id: userId }),
    ]);

    res.json({
      message: "Your myHRSG account has been permanently deleted.",
    });
  } catch (error) {
    console.error("deleteMyAccount error:", error);
    res.status(500).json({ error: "Failed to delete myHRSG account." });
  }
};
