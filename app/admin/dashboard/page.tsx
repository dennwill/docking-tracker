"use client";

import { useEffect, useMemo, useState } from "react";
import { Status } from "@/lib/types";
import VesselAvailabilityChart, { STATUS_COLORS } from "@/components/custom/vessel-availability-chart";

export default function DashboardPage() {
  const [status, setStatus] = useState<Status[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const StatusRes = await fetch("/api/dashboard");
        const StatusData = await StatusRes.json();
        setStatus(StatusData);
      } catch (err) {
        console.log(err);
      }
    };
    fetchData();
  }, []);

  console.log(status);

  const AvailabilityData = useMemo(() => {
    const statusCounts = status.reduce((acc, currentStatus) => {
      const statusName = currentStatus.status;
      acc[statusName] = (acc[statusName] || 0) + 1;
      return acc;
    }, {} as { [key: string]: number });

    return Object.keys(STATUS_COLORS)
      .map((name) => ({
        name: name,
        value: statusCounts[name] || 0,
      }))
      .filter((item) => item.value > 0);
  }, [status]);

  return (
    <div className="px-8 md:px-16 lg:px-24 xl:px-28 py-8 w-full">
      <h2 className="text-center justify-center font-semibold text-xl mt-4">Dashboard</h2>

      <div className="p-4 md:p-6 lg:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <VesselAvailabilityChart data={AvailabilityData} />
          </div>
        </div>
      </div>
    </div>
  );
}
