import React from "react";
import { useOutletContext } from "react-router-dom";
import DashboardTrainerDirectory from "../../components/DashboardTrainerDirectory.jsx";

export default function CorporateTrainers() {
  const { user, organisation, refreshDashboard } = useOutletContext();

  return (
    <DashboardTrainerDirectory
      mode="corporate"
      defaultOrganizationName={organisation?.name || ""}
      defaultContactName={user?.name || ""}
      defaultContactEmail={user?.email || ""}
      isCorporateActive={organisation?.membershipStatus === "active"}
      onRequestSubmitted={refreshDashboard}
    />
  );
}
