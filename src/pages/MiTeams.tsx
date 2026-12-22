import React from "react";
import { useTeams } from "../hook/useTeams";

const MiTeams: React.FC = () => {
  const { userName, userId, tenantId, isTeams } = useTeams();

  return (
    <div className="main-content" style={{ padding: "20px" }}>
      <h1>Microsoft Teams Integration</h1>

      {isTeams ? (
        <div>
          <h2>Connected to Microsoft Teams</h2>

          <p>User: {userName}</p>
          <p>User ID: {userId}</p>
          <p>Tenant ID: {tenantId}</p>
        </div>
      ) : (
        <p>Running outside Microsoft Teams</p>
      )}
    </div>
  );
};

export default MiTeams;