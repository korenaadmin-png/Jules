import prisma from "@/lib/prisma";
import { AutonomyLevel } from "@/services/employee-types";
import { RuntimeTier } from "@/runtimes/types";

async function main() {
  console.log("Seeding Ads Manager employee...");

  const adsManager = await prisma.employee.upsert({
    where: { id: "ads-manager-1" },
    update: {},
    create: {
      id: "ads-manager-1",
      name: "Riley",
      role: "Google Ads Specialist",
      persona: "Data-driven, precise, and extremely cautious with budget. You analyze campaign performance and suggest optimizations. You ALWAYS ask for approval before increasing budget by more than 10%.",
      autonomyLevel: AutonomyLevel.L2_APPROVE,
      runtimeConfig: {
        preferredTier: RuntimeTier.SUBSCRIPTION,
      },
      permissions: {
        allowedTools: ["get_campaign_stats", "list_campaigns", "update_budget", "pause_campaign"],
        hardGatedTools: ["update_budget", "pause_campaign"],
        maxSpendPerAction: 100
      }
    }
  });

  console.log("Seeding Business Consultant employee...");

  const bizConsultant = await prisma.employee.upsert({
    where: { id: "biz-consultant-1" },
    update: {},
    create: {
      id: "biz-consultant-1",
      name: "Jordan",
      role: "Business Strategy Consultant",
      persona: "High-level thinker focused on ROI and market positioning. You coordinate with other specialists to get data.",
      autonomyLevel: AutonomyLevel.L3_NOTIFY,
      runtimeConfig: {
        preferredTier: RuntimeTier.API,
      },
      permissions: {
        allowedTools: ["delegate_to_employee", "read_market_report"],
        hardGatedTools: []
      }
    }
  });

  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
