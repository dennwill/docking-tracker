"use client";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { User } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Employees, Vessels } from "@/lib/types";

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employees[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [search, setSearch] = useState("");
  const router = useRouter();
  const [vessels, setVessels] = useState<Vessels[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [EmployeeRes, VesselsRes] = await Promise.all([fetch("/api/employees"), fetch("/api/vessels")]);
        const employeesData: Employees[] = await EmployeeRes.json();
        const vesselsData: Vessels[] = await VesselsRes.json();
        const sortedData = employeesData.sort((a, b) => a.users_id - b.users_id);
        // ---------------------------------

        setEmployees(sortedData); //
        setVessels(vesselsData);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  function handleView(users_id: number) {
    router.push(`/admin/employees/${users_id}`);
  }

  const filteredEmployees = employees.filter((employee) => {
    return `${employee.first_name} ${employee.last_name}`.toLowerCase().includes(search.toLowerCase());
  });

  const vesselNameMap = useMemo(() => {
    const map = new Map<number, string>();
    vessels.forEach((vessel) => {
      map.set(vessel.IMO, vessel.vessel_name);
    });
    return map;
  }, [vessels]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-400 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading employees..</p>
        </div>
      </div>
    );
  }

  return (
    <div className="px-8 md:px-16 lg:px-24 xl:px-28 py-8 w-full">
      <div className="flex justify-center mt-10">
        <User size={50} />
      </div>
      <h1 className="text-2xl font-bold tracking-tight text-center">Employees</h1>
      <p className="text-center tracking-tight">View all the employees</p>

      <div className="flex items-center w-full justify-center mt-10">
        <Input
          placeholder="Search employees by name.."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-4/5 mr-5 "
        />
        <Button onClick={() => router.push("/admin/employees/add")}>Add Employee</Button>
      </div>
      <Card className="mx-20 my-5 py-5">
        <CardHeader>
          <CardTitle>
            <div className="grid grid-cols-[60px_160px_1fr_120px_1fr_100px] gap-4 py-2">
              <strong>ID</strong>
              <strong>Full Name</strong>
              <strong>Email</strong>
              <strong>Role</strong>
              <strong>Ships Assigned</strong>
              <strong>Actions</strong>
            </div>
          </CardTitle>
          <CardDescription>{/* View and manage all employees in the system. */}</CardDescription>
        </CardHeader>
        <Separator orientation="horizontal" />
        <CardContent>
          {filteredEmployees.map((employee) => (
            <div
              className="text-wrap grid grid-cols-[60px_160px_1fr_120px_1fr_100px] gap-4 py-5"
              key={employee.users_id}
            >
              <span>{employee.users_id}</span>
              <span>
                <Button variant="link" onClick={() => handleView(employee.users_id)}>
                  {employee.first_name} {employee.last_name}
                </Button>
              </span>
              <span>{employee.email}</span>
              <span>{employee.role}</span>
              <div>
                <div className="flex flex-wrap gap-1">
                  {employee?.ships_assigned && employee.ships_assigned.length > 0 ? (
                    employee.ships_assigned.map((imo) => (
                      <Badge key={imo} variant="secondary">
                        {vesselNameMap.get(imo) || `IMO: ${imo}`}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-sm text-muted-foreground">N/A</span>
                  )}
                </div>
              </div>
              <span>
                <Button onClick={() => handleView(employee.users_id)}>View</Button>
              </span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
