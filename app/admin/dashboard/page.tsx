"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useEffect, useMemo, useState } from "react";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
import { Button } from "@/components/ui/button";
import { Status } from "@/lib/types";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Pencil } from "lucide-react";
import VesselAvailabilityChart, { STATUS_COLORS } from "@/components/custom/vessel-availability-chart";
import { GETBADGECOLORS } from "@/lib/constants";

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

  const handleStatusChange = async (IMO: number, status: string) => {
    const res = await fetch("/api/status", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ IMO, status }),
    });
    if (res.ok) {
      setStatus((prev) => prev.map((s) => (s.IMO === IMO ? { ...s, status } : s)));
    }
  };

  return (
    <div className="px-8 md:px-16 lg:px-24 xl:px-28 py-8 w-full">
      <h2 className="text-center justify-center font-semibold text-xl mt-4">Dashboard</h2>

      <div className="p-4 md:p-6 lg:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <VesselAvailabilityChart data={AvailabilityData} />
          </div>

          <div className="lg:col-span-2">
            <Card className="h-full">
              <CardHeader>
                <CardTitle>Vessel Status</CardTitle>
                <CardDescription>Display status of all vessels. Hover for more details.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-[1fr_1fr_1fr_auto] text-center -full">
                  <strong className="w-8">IMO</strong>
                  <strong>Vessel</strong>
                  <strong>Status</strong>
                  <strong className="w-6">{/* Action */}</strong>
                </div>
                <Separator orientation="horizontal" />
                {status.map((stat) => (
                  <div className="grid grid-cols-[1fr_1fr_1fr_auto] h-full text-[15px] my-2 text-center" key={stat.IMO}>
                    <div className="w-8 mt-2">{stat.IMO}</div>
                    <div>
                      <HoverCard>
                        <HoverCardTrigger>
                          <Button variant="link">{stat.vessels.vessel_name}</Button>
                        </HoverCardTrigger>
                        <HoverCardContent>
                          <div className="text-xs">
                            <strong>IMO:</strong> {stat.IMO} <br />
                            <strong>Reason:</strong> {stat.reason} <br />
                            <strong>Target Date:</strong> {stat.target_date || "-"} <br />
                          </div>
                        </HoverCardContent>
                      </HoverCard>
                    </div>
                    <div className="mt-2">
                      <Badge className={GETBADGECOLORS(stat.status)}>{stat.status || "Not Set"}</Badge>
                    </div>
                    <div>
                      <span title={stat.status === "Docking" ? "Must be marked as done before changing status." : ""}>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              size="icon"
                              variant="ghost"
                              aria-label="Edit Status"
                              disabled={stat.status === "Docking"}
                            >
                              <Pencil className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent>
                            {Object.keys(STATUS_COLORS).map((statusOption) =>
                              statusOption === "Docking" ? (
                                <span title="Docking can only be initiated." key={statusOption}>
                                  <DropdownMenuItem disabled>{statusOption}</DropdownMenuItem>
                                </span>
                              ) : (
                                <DropdownMenuItem
                                  key={statusOption}
                                  onClick={async () => {
                                    await handleStatusChange(stat.IMO, statusOption);
                                  }}
                                  className={stat.status === statusOption ? "font-bold bg-gray-600" : ""}
                                >
                                  {statusOption}
                                </DropdownMenuItem>
                              )
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
