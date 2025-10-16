"use client";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { User } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Employees, Vessels } from "@/lib/types";
import { EmployeeListItem } from "@/components/custom/employee-list-item"; // Adjust import path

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

        setEmployees(sortedData);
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
    <div className="p-4 sm:p-6 lg:p-8 w-full">
      <div className="flex justify-center mt-10">
        <User size={50} />
      </div>
      <h1 className="text-2xl font-bold tracking-tight text-center">Employees</h1>
      <p className="text-center tracking-tight">View all the employees</p>

      <div className="flex flex-col md:flex-row gap-4 items-center justify-center w-full max-w-2xl mx-auto mt-10">
        <Input
          placeholder="Search employees by name.."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full md:w-auto md:flex-1"
        />
        <Button onClick={() => router.push("/admin/employees/add")} className="w-full md:w-auto">
          Add Employee
        </Button>
      </div>

      <Card className="my-5">
        <CardHeader className="hidden lg:block">
          <CardTitle>
            <div className="grid grid-cols-[60px_160px_1fr_120px_1fr_100px] gap-4 py-2">
              <strong>ID</strong>
              <strong>Full Name</strong>
              <strong>Email</strong>
              <strong>Role</strong>
              <strong>Ships Assigned</strong>
              <strong className="text-right">Actions</strong>
            </div>
          </CardTitle>
        </CardHeader>
        <div className="hidden lg:block">
          <Separator />
        </div>

        <CardContent className="p-0">
          {filteredEmployees.length === 0 ? (
            <div className="text-center text-gray-500 py-10">There are no employees.</div>
          ) : (
            filteredEmployees.map((employee) => (
              <EmployeeListItem
                key={employee.users_id}
                employee={employee}
                vesselNameMap={vesselNameMap}
                onView={handleView}
              />
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
