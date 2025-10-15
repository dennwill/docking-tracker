"use client";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Ship } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Employees, Vessels } from "@/lib/types";
import { FLAG_STATES } from "@/lib/constants";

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
    <div className="px-8 md:px-16 lg:px-24 xl:px-28 py-8 w-full">
      <div className="flex justify-center mt-10">
        <Ship size={50} />
      </div>
      <h1 className="text-2xl font-bold tracking-tight text-center">Vessels</h1>
      <p className="text-center tracking-tight">View all the vessels</p>

      <div className="flex items-center w-full justify-center mt-10">
        <Input
          placeholder="Search vessels by name.."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-4/5 mr-5 "
        />
        <Button onClick={() => router.push("/admin/vessels/add")}>Add Vessels</Button>
      </div>
      <Card className="mx-20 my-5 py-5">
        <CardHeader>
          <CardTitle>
            <div className="grid grid-cols-8 gap-4 py-2">
              <strong>IMO</strong>
              <strong>Vessel Name</strong>
              <strong>Call Sign</strong>
              <strong>MMSI</strong>
              <strong>Flag State</strong>
              <strong>OS</strong>
              <strong>Fleet</strong>
            </div>
          </CardTitle>
          <CardDescription>{/* View and manage all employees in the system. */}</CardDescription>
        </CardHeader>
        <Separator orientation="horizontal" />
        <CardContent>
          {filteredVessels?.length === 0 ? (
            <div className="text-center text-gray-500 py-10">There are no vessels.</div>
          ) : (
            filteredVessels?.map((vessel) => (
              <div className="grid grid-cols-8 gap-4 py-5" key={vessel.IMO}>
                <span>{vessel.IMO ? vessel.IMO : <span className="text-gray-500 select-none">N/A</span>}</span>
                <span>
                  <Button variant="link" onClick={() => handleView(vessel.IMO)}>
                    {vessel.vessel_name ? vessel.vessel_name : <span className="text-gray-500 select-none">N/A</span>}
                  </Button>
                </span>
                <span>
                  {vessel.call_sign ? vessel.call_sign : <span className="text-gray-500 select-none">N/A</span>}
                </span>
                <span>{vessel.MMSI ? vessel.MMSI : <span className="text-gray-500 select-none">N/A</span>}</span>
                <span>
                  {FLAG_STATES.find((fs) => fs.value === vessel.flag_state)?.label ? (
                    FLAG_STATES.find((fs) => fs.value === vessel.flag_state)?.label
                  ) : (
                    <span className="text-gray-500 select-none">N/A</span>
                  )}
                </span>
                <div>
                  {(() => {
                    const matchingEmployee = employees?.find((emp) => emp.users_id === vessel.os_id);

                    if (matchingEmployee) {
                      return (
                        <span>
                          {matchingEmployee.first_name} {matchingEmployee.last_name}
                        </span>
                      );
                    } else {
                      return <span className="text-gray-500 select-none">N/A</span>;
                    }
                  })()}
                </div>
                <span>{vessel.fleet ? vessel.fleet : <span className="text-gray-500 select-none">N/A</span>}</span>
                <span>
                  <Button onClick={() => handleView(vessel.IMO)}>View</Button>
                </span>
              </div>
            ))
          )}
        </CardContent>
      </Card>
      {/* <Button onClick={() => router.push("/admin/vessels/add")}>
        Add Vessel
      </Button> */}
    </div>
  );
}
