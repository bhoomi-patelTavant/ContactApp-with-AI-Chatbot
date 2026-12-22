import { useEffect, useState } from "react";
import { app } from "@microsoft/teams-js";

interface TeamsContext {
  userName?: string;
  userId?: string;
  tenantId?: string;
  isTeams: boolean;
}

export function useTeams() {
  const [context, setContext] = useState<TeamsContext>({
    isTeams: false,
  });

  useEffect(() => {
    const initializeTeams = async () => {
      try {
        await app.initialize();

        const teamsContext = await app.getContext();

        setContext({
          userName: teamsContext.user?.userPrincipalName,
          userId: teamsContext.user?.id,
          tenantId: teamsContext.user?.tenant?.id,
          isTeams: true,
        });
      } catch (error) {
        console.log("Application running outside Teams");
      }
    };

    initializeTeams();
  }, []);

  return context;
}