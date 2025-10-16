"use client";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Ship } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Employees, Vessels } from "@/lib/types";
import { VesselListItem } from "@/components/custom/vessel-list-item";

export default function VesselsPage() {
  const [vessels, setVessels] = useState<Vessels[] | null>([]);
  const [employees, setEmployees] = useState<Employees[] | null>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const router = useRouter();
  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [VesselRes, EmployeeRes] = await Promise.all([fetch("/api/vessels"), fetch("/api/employees")]);
        const Vesseldata: Vessels[] = await VesselRes.json();
        const Employeedata: Employees[] = await EmployeeRes.json();

        setVessels(Vesseldata);
        setEmployees(Employeedata);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  function handleView(MMSI: number) {
    router.push(`/admin/vessels/${MMSI}`);
  }

  const filteredVessels = vessels?.filter((vessel) => {
    return `${vessel.vessel_name}`.toLowerCase().includes(search.toLowerCase());
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-400 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading vessels..</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 w-full">
      <div className="flex justify-center mt-10">
        <Ship size={50} />
      </div>
      <h1 className="text-2xl font-bold tracking-tight text-center">Vessels</h1>
      <p className="text-center tracking-tight">View all the vessels</p>

      <div className="flex flex-col md:flex-row gap-4 items-center justify-center w-full max-w-2xl mx-auto mt-10">
        <Input
          placeholder="Search vessels by name.."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full md:w-auto md:flex-1"
        />
        <Button onClick={() => router.push("/admin/vessels/add")} className="w-full md:w-auto">
          Add Vessel
        </Button>
      </div>

      <Card className="my-5">
        <CardHeader className="hidden lg:block">
          <CardTitle>
            <div className="grid grid-cols-8 gap-4 py-2">
              <strong>IMO</strong>
              <strong>Vessel Name</strong>
              <strong>Call Sign</strong>
              <strong>MMSI</strong>
              <strong>Flag State</strong>
              <strong>OS</strong>
              <strong>Fleet</strong>
              <strong className="text-right">Action</strong>
            </div>
          </CardTitle>
        </CardHeader>
        <div className="hidden lg:block">
          <Separator />
        </div>

        <CardContent className="p-0">
          {filteredVessels?.length === 0 ? (
            <div className="text-center text-gray-500 py-10">There are no vessels.</div>
          ) : (
            filteredVessels?.map((vessel) => (
              <VesselListItem key={vessel.IMO} vessel={vessel} employees={employees} onView={handleView} />
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
