"use client";

import { Badge, BadgeVariant } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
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
import { STATUS_COLORS } from "@/components/custom/vessel-availability-chart";

interface FleetStatusListProps {
  statuses: Status[];
  fleetNumber: number;
  handleStatusChange: (IMO: number, status: string) => Promise<void>;
}
export function FleetStatusList({ statuses, fleetNumber, handleStatusChange }: FleetStatusListProps) {
  return (
    <>
      {/* Table Header */}
      <div className="grid grid-cols-[1fr_2fr_1.5fr_auto] text-center text-sm font-bold mb-2">
        <span>IMO</span>
        <span>Vessel</span>
        <span>Status</span>
        <span className="w-6">{/* Action */}</span>
      </div>
      <Separator orientation="horizontal" className="mb-2" />

      {/* Table Body - Filters by the fleetNumber prop */}
      {statuses
        .filter((stat) => stat.vessels.fleet === fleetNumber)
        .sort((a, b) => a.vessels.vessel_name.localeCompare(b.vessels.vessel_name))
        .map((stat) => (
          <div
            className="grid grid-cols-[1fr_2fr_1.5fr_auto] items-center h-full text-[15px] my-2 text-center"
            key={stat.IMO}
          >
            <div className="text-xs">{stat.IMO}</div>

            <div>
              <HoverCard>
                <HoverCardTrigger asChild>
                  <Button variant="link" className="p-0 h-auto">
                    <span className="text-xs">{stat.vessels.vessel_name}</span>
                  </Button>
                </HoverCardTrigger>
                <HoverCardContent className="w-auto">
                  <div className="text-xs text-left">
                    <strong>IMO:</strong> {stat.IMO} <br />
                    <strong>Reason:</strong> {stat.reason} <br />
                    <strong>Target Date:</strong> {stat.target_date || "-"}
                  </div>
                </HoverCardContent>
              </HoverCard>
            </div>

            <div>
              <Badge variant={stat.status as BadgeVariant}>{stat.status || "Not Set"}</Badge>
            </div>

            <div>
              <span title={stat.status === "Docking" ? "Must be marked as done before changing status." : ""}>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button size="icon" variant="ghost" aria-label="Edit Status" disabled={stat.status === "Docking"}>
                      <Pencil className="w-4 h-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    {Object.keys(STATUS_COLORS)
                      .filter((opt) => opt !== "Docking")
                      .map((statusOption) => (
                        <DropdownMenuItem
                          key={statusOption}
                          onClick={() => handleStatusChange(stat.IMO, statusOption)}
                          className={stat.status === statusOption ? "font-bold bg-muted" : ""}
                        >
                          {statusOption}
                        </DropdownMenuItem>
                      ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </span>
            </div>
          </div>
        ))}
    </>
  );
}
