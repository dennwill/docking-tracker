"use client";

import { Badge, BadgeVariant } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useEffect, useMemo, useState } from "react";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
import { Button } from "@/components/ui/button";
import { Status, Vessels } from "@/lib/types";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Pencil } from "lucide-react";
import VesselAvailabilityChart, { STATUS_COLORS } from "@/components/custom/vessel-availability-chart";
import { GETBADGECOLORS } from "@/lib/constants";
import { FleetStatusList } from "@/components/custom/status-card-content";

export default function StatusPage() {
  const [status, setStatus] = useState<Status[]>([]);
  const [vessels, setVessels] = useState<Vessels[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [StatusRes, VesselsRes] = await Promise.all([fetch("/api/dashboard"), fetch("/api/vessels")]);
        const StatusData = await StatusRes.json();
        const VesselsData = await VesselsRes.json();

        setStatus(StatusData);
        setVessels(VesselsData);
      } catch (err) {
        console.log(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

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

  console.log("Status:", status);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-400 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading status..</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="px-8 md:px-16 lg:px-24 xl:px-40 py-8 w-full">
        <h2 className="text-center justify-center font-semibold text-xl mt-4">Vessel Status</h2>
        <p className="text-center tracking-tight text-gray-500">View and edit vessel status grouped by fleet</p>
        <div className="p-4 md:p-6 lg:p-8 grid-cols-3">
          <Card className="h-full my-6">
            <CardHeader>
              <CardTitle>Fleet 1</CardTitle>
              <CardDescription>Display status of all vessels in fleet 1.</CardDescription>
            </CardHeader>
            <CardContent>
              <FleetStatusList statuses={status} fleetNumber={1} handleStatusChange={handleStatusChange} />
            </CardContent>
          </Card>

          <Card className="h-full my-6">
            <CardHeader>
              <CardTitle>Fleet 2</CardTitle>
              <CardDescription>Display status of all vessels in fleet 2.</CardDescription>
            </CardHeader>
            <CardContent>
              <FleetStatusList statuses={status} fleetNumber={2} handleStatusChange={handleStatusChange} />
            </CardContent>
          </Card>

          <Card className="h-full my-6">
            <CardHeader>
              <CardTitle>Fleet 3</CardTitle>
              <CardDescription>Display status of all vessels in fleet 3.</CardDescription>
            </CardHeader>
            <CardContent>
              <FleetStatusList statuses={status} fleetNumber={3} handleStatusChange={handleStatusChange} />
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
