import React from "react";
import { useOutletContext } from "react-router-dom";
import DashboardTrainerDirectory from "../../components/DashboardTrainerDirectory.jsx";

export default function TrainerDirectoryPage() {
  const { trainer, refreshTrainerWorkspace } = useOutletContext();

  return (
    <DashboardTrainerDirectory
      mode="trainer"
      defaultOrganizationName={
        trainer?.organizationOrIndependent || trainer?.name || ""
      }
      defaultContactName={trainer?.name || ""}
      defaultContactEmail={trainer?.email || ""}
      isCorporateActive={true}
      onRequestSubmitted={refreshTrainerWorkspace}
    />
  );
}
