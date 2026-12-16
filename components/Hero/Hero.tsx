"use client";

import DashboardCards from "./DashboardCards";
import Charts from "./Charts";
import DashboardFeatures from "./DashboardFeatures";
import DashboardFooter from "./DashboardFooter";

export default function Hero() {
  return (
    <div className="mx-auto max-w-[1600px] space-y-8 p-6 lg:p-8">
      <DashboardCards />
      <Charts />
      <DashboardFeatures />
      <DashboardFooter />
    </div>
  );
}
