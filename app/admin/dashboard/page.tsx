"use client";

import { useEffect, useMemo, useState } from "react";
import { Status } from "@/lib/types";
import VesselAvailabilityChart, { STATUS_COLORS } from "@/components/custom/vessel-availability-chart";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export default function DashboardPage() {
  const [status, setStatus] = useState<Status[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const statusRes = await fetch("/api/dashboard");
        if (!statusRes.ok) throw new Error("Failed to fetch status data");

        const statusData: Status[] = await statusRes.json();

        const processedData = statusData.map((stat) => ({
          ...stat,
          status: stat.status || "Not Set",
        }));

        setStatus(processedData);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const availabilityByFleet = useMemo(() => {
    const groupedByFleet = status.reduce((acc, currentStatus) => {
      const fleet = currentStatus.vessels.fleet;
      if (!acc[fleet]) acc[fleet] = [];
      acc[fleet].push(currentStatus);
      return acc;
    }, {} as Record<number, Status[]>);

    return Object.fromEntries(
      Object.entries(groupedByFleet).map(([fleet, fleetStatuses]) => {
        const statusCounts = fleetStatuses.reduce((acc, s) => {
          acc[s.status] = (acc[s.status] || 0) + 1;
          return acc;
        }, {} as Record<string, number>);

        const chartData = Object.keys(STATUS_COLORS)
          .map((name) => ({ name, value: statusCounts[name] || 0 }))
          .filter((item) => item.value > 0);

        return [fleet, { chartData, statuses: fleetStatuses }];
      })
    );
  }, [status]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-400 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 w-full">
      <h2 className="text-center justify-center font-semibold text-xl mt-4">Dashboard</h2>
      <p className="text-center tracking-tight text-gray-500 mb-8">Vessel availability per fleet</p>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 items-start">
        {Object.entries(availabilityByFleet)
          .sort(([fleetA], [fleetB]) => Number(fleetA) - Number(fleetB))
          .map(([fleetNumber, fleetData]) => {
            const statusesForFooter = fleetData.statuses.reduce((acc, stat) => {
              if (!acc[stat.status]) acc[stat.status] = [];
              acc[stat.status].push(stat);
              return acc;
            }, {} as Record<string, Status[]>);

            return (
              <Card key={fleetNumber} className="flex flex-col">
                <CardHeader>
                  <CardTitle>Fleet {fleetNumber} Availability</CardTitle>
                  <CardDescription>Current status distribution for all vessels in this fleet.</CardDescription>
                </CardHeader>
                <CardContent className="flex-grow">
                  {fleetData.chartData.length > 0 ? (
                    <div className="relative aspect-square">
                      <VesselAvailabilityChart data={fleetData.chartData} />
                    </div>
                  ) : (
                    <div className="flex items-center justify-center h-48 text-sm text-gray-500">
                      No availability data for this fleet.
                    </div>
                  )}
                </CardContent>

                {fleetData.statuses.length > 0 && (
                  <>
                    <Separator className="my-4" />
                    <CardFooter className="flex flex-col items-start gap-2 text-sm">
                      {Object.entries(statusesForFooter).map(([statusName, vessels]) => (
                        <div key={statusName} className="w-full">
                          <div className="flex justify-between font-semibold">
                            <span>{statusName}</span>
                            <span>({vessels.length})</span>
                          </div>
                          <ul className="text-xs text-muted-foreground list-disc pl-5">
                            {vessels.map((v) => (
                              <li key={v.IMO}>{v.vessels.vessel_name}</li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </CardFooter>
                  </>
                )}
              </Card>
            );
          })}
      </div>
    </div>
  );
}
