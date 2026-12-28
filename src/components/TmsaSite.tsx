"use client";

import { useState } from "react";
import { BranchId } from "@/data/showroom";
import { HeroShowroom } from "@/components/hero/HeroShowroom";
import { CatalogSection } from "@/components/sections/CatalogSection";
import { ToyotaPlanSection } from "@/components/sections/ToyotaPlanSection";
import { UsedVehiclesSection } from "@/components/sections/UsedVehiclesSection";
import { EcosystemSection } from "@/components/sections/EcosystemSection";
import { SiteFooter } from "@/components/sections/SiteFooter";

export function TmsaSite() {
  const [selectedBranch, setSelectedBranch] = useState<BranchId>("posadas");

  return (
    <div className="min-h-[100dvh] w-full bg-[#0B0C0E] text-[#F5F6F8]">
      <main>
        <HeroShowroom
          selectedBranch={selectedBranch}
          onSelectBranch={setSelectedBranch}
        />
        <CatalogSection selectedBranch={selectedBranch} />
        <ToyotaPlanSection selectedBranch={selectedBranch} />
        <UsedVehiclesSection selectedBranch={selectedBranch} />
        <EcosystemSection selectedBranch={selectedBranch} />
      </main>
      <SiteFooter selectedBranch={selectedBranch} />
    </div>
  );
}
