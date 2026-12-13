/**
 * Shared authentication & workspace routing helpers.
 * Ensures existing individual members & admins keep their exact current experience
 * while supporting Organisation-linked corporate accounts and Corporate Trainers safely.
 */

export const hasCorporateMembership = (user) =>
  Array.isArray(user?.corporateMemberships) &&
  user.corporateMemberships.length > 0;

export const hasTrainerProfile = (user) => Boolean(user?.trainerProfile?.id);

export const getTrainerDestination = (user) => {
  if (!user) return "/login?role=trainer";
  if (hasTrainerProfile(user)) {
    return "/trainer/dashboard";
  }
  return "/trainer/onboarding";
};

export const hasIndividualAccess = (user) => {
  if (!user) return false;
  if (user.role?.toLowerCase() === "admin") return true;
  if (user.status === "accepted") return true;
  // Individual members who completed the individual onboarding flow & are on waitlist
  if (user.isProfileComplete && user.status === "pending") return true;
  return false;
};

export const getIndividualDestination = (user) => {
  if (!user) return "/login";
  if (!user.isProfileComplete) return "/complete-profile";
  if (user.status === "pending") return "/waitlist";
  return user.role?.toLowerCase() === "admin" ? "/admin" : "/profile";
};

export const getDefaultAuthDestination = (user) => {
  if (!user) return "/login";
  const hasCorp = hasCorporateMembership(user);
  const hasInd = hasIndividualAccess(user);
  const hasTrainer = hasTrainerProfile(user);

  if (hasCorp && !hasInd) {
    return "/corporate/dashboard";
  }
  if (hasTrainer && !hasInd && !hasCorp) {
    return getTrainerDestination(user);
  }
  return getIndividualDestination(user);
};
