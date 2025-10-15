"use client";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useParams } from "next/navigation";
import { useState, useEffect, ChangeEvent } from "react";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { User, Pencil, Trash2, Ship } from "lucide-react";
import { Input } from "@/components/ui/input";
import { ChevronUp } from "lucide-react";

import { Employees } from "@/lib/types";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { FLAG_STATES } from "@/lib/constants";
import { Vessels } from "@/lib/types";

export default function VesselsDetailsPage() {
  // States
  const [originalVessel, setOriginalVessel] = useState<Vessels | null>(null);
  const [employees, setEmployees] = useState<Employees[] | null>([]);
  const [vessel, setVessel] = useState<Vessels | null>(null);

  const [loading, setLoading] = useState<boolean>(true);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const router = useRouter();

  // Variables
  const params = useParams();
  const vesselId = params.id as string;

  // Data Fetching
  useEffect(() => {
    // Guard clause: Don't run if vesselId is not available
    if (!vesselId) {
      return;
    }

    const fetchData = async () => {
      setLoading(true);

      try {
        const [vesselRes, employeeRes] = await Promise.all([
          fetch(`/api/vessels/${vesselId}`),
          fetch(`/api/employees/`),
        ]);

        if (!vesselRes.ok) {
          throw new Error(`Failed to fetch vessel. Status: ${vesselRes.status}`);
        }
        if (!employeeRes.ok) {
          throw new Error(`Failed to fetch employees. Status: ${employeeRes.status}`);
        }

        const vesselData: Vessels = await vesselRes.json();
        const employeeData: Employees[] = await employeeRes.json();

        setVessel(vesselData);
        setOriginalVessel(vesselData);
        setEmployees(employeeData);
      } catch (err) {
        if (err instanceof Error) {
          toast.error(err.message);
        } else {
          toast.error("An unknown error occurred.");
        }

        setVessel(null);
        setEmployees([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [vesselId]);

  // useEffect(() => {
  // // For the dropdown to already pre-select the user role for first-time render
  // if (vessel?.role) {
  //     setValue(employee.role);
  //     }
  // }, [employee]);

  // useEffect(() => {
  //     const fetchVesselData = async() => {
  //         try {
  //         const res = await fetch ("/api/vessels")

  //         if (!res.ok) {
  //             throw new Error("Failed to fetch vessels data.")
  //         }

  //         const data = await res.json();

  //         setVessels(data);
  //         setOriginalVessels(data)

  //         } catch (err) {
  //             if (err instanceof Error) {
  //                 setError(err.message)
  //             } else {
  //                 setError("An unknown error occured.")
  //             }
  //         }
  //     }
  //     fetchVesselData();
  // },[])

  // Event Handlers
  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleCancel = () => {
    setVessel(originalVessel);
    setIsEditing(false);
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (vessel) {
      setVessel((prev) => (prev ? { ...prev, [name]: value } : null));
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this employee?")) return;

    try {
      const res = await fetch(`/api/vessels/${vesselId}`, {
        method: "DELETE",
      });

      if (res.ok) {
        router.push("/admin/vessels");
        toast.success("Vessel successfully deleted.");
      } else {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed to delete vessel.");
      }
    } catch (err) {
      if (err instanceof Error) {
        toast.error(err.message);
        console.error("Deletion error:", err.message);
        toast.error(`Error deleting vessel: ${err.message}`);
      }
    }
  };

  const handleSave = async () => {
    if (!vessel) return;
    console.log("Vessel ID:", vesselId);

    try {
      const res = await fetch(`/api/vessels/${vesselId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(vessel),
      });

      if (!res.ok) {
        toast.error("Failed to update employee data.");
      }

      console.log(vessel);
      // const updatedEmployee = await res.json();

      console.log(vesselId);
      setVessel(vessel);
      setOriginalVessel(vessel);
      setIsEditing(false);
      toast.success("Vessel updated successfully!");
      // router.refresh();
    } catch (err) {
      if (err instanceof Error) {
        toast.error(err.message);
      }
    }
  };

  // console.log(vessel);
  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-400 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading vessel details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <div className="flex flex-col gap-4 w-full max-w-4xl">
        <h1 className="text-2xl font-bold tracking-tight text-center">Vessel Details</h1>

        <div className="flex flex-col md:flex-row gap-6 items-stretch w-full max-w-4xl">
          {/* Card 1: Vessel Information */}
          <Card className="flex flex-col w-full">
            <CardHeader>
              <CardTitle>
                <Ship />
                <br></br>Vessel Information
              </CardTitle>
              <CardDescription>Personal details about this vessel</CardDescription>
            </CardHeader>
            <CardContent>
              {isEditing ? (
                <>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="IMO">IMO</Label>
                      <Input
                        type="number"
                        id="IMO"
                        name="IMO"
                        value={vessel?.IMO || ""}
                        onChange={handleChange}
                        disabled
                        required
                      ></Input>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="MMSI">MMSI</Label>
                      <Input
                        type="number"
                        id="MMSI"
                        name="MMSI"
                        value={vessel?.MMSI || ""}
                        onChange={handleChange}
                        required
                      ></Input>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="vessel_name">Vessel Name</Label>
                      <Input
                        type="text"
                        id="vessel_name"
                        name="vessel_name"
                        value={vessel?.vessel_name || ""}
                        onChange={handleChange}
                        required
                      ></Input>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="call_sign">Call Sign</Label>
                      <Input
                        type="text"
                        id="call_sign"
                        name="call_sign"
                        value={vessel?.call_sign || ""}
                        onChange={handleChange}
                      ></Input>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="flag_state">Flag State</Label>
                      <Input
                        type="email "
                        id="flag_state"
                        name="flag_state"
                        value={vessel?.flag_state || ""}
                        onChange={handleChange}
                      ></Input>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="fleet">Fleet</Label>
                      <Input
                        type="number "
                        id="fleet"
                        name="fleet"
                        value={vessel?.fleet || ""}
                        onChange={handleChange}
                      ></Input>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex-grow text-sm/8">
                    <p>
                      <b>IMO:</b> {vessel?.IMO ? vessel.IMO : <span className="text-gray-500 select-none">N/A</span>}
                    </p>
                    <p>
                      <b>MMSI:</b> {vessel?.MMSI ? vessel.MMSI : <span className="text-gray-500 select-none">N/A</span>}
                    </p>
                    <p>
                      <b>Vessel Name:</b>{" "}
                      {vessel?.vessel_name ? (
                        vessel.vessel_name
                      ) : (
                        <span className="text-gray-500 select-none">N/A</span>
                      )}
                    </p>
                    <p>
                      <b>Call Sign:</b>{" "}
                      {vessel?.call_sign ? vessel.call_sign : <span className="text-gray-500 select-none">N/A</span>}
                    </p>
                    <p>
                      <b>Flag State:</b>{" "}
                      {FLAG_STATES.find((fs) => fs.value === vessel?.flag_state)?.label ? (
                        FLAG_STATES.find((fs) => fs.value === vessel?.flag_state)?.label
                      ) : (
                        <span className="text-gray-500 select-none">N/A</span>
                      )}
                    </p>
                    <p>
                      <b>Fleet:</b>{" "}
                      {vessel?.fleet ? vessel.fleet : <span className="text-gray-500 select-none">N/A</span>}
                    </p>
                  </div>
                </>
              )}
            </CardContent>

            <CardFooter>
              <p> </p>
            </CardFooter>
          </Card>

          {/* Card 2: PIC */}
          <Card className="flex flex-col w-full">
            <CardHeader>
              <CardTitle>
                <User />
                <br></br>Person In-Charge
              </CardTitle>
              <CardDescription>Details about the PIC</CardDescription>
            </CardHeader>
            <CardContent>
              {isEditing ? (
                <>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <strong>Owner Superintendent: </strong>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="outline" className="flex items-center">
                            <span>
                              {employees?.find((emp) => emp.users_id === vessel?.os_id)?.first_name}{" "}
                              {employees?.find((emp) => emp.users_id === vessel?.os_id)?.last_name}
                            </span>
                            <ChevronUp />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                          <DropdownMenuLabel>OS</DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          {employees
                            ?.filter((filteredEmployee) => filteredEmployee.role === "Owner Superintendent")
                            ?.map((os) => (
                              <DropdownMenuItem
                                key={os.users_id}
                                onClick={() => {
                                  setVessel((prev) =>
                                    prev
                                      ? {
                                          ...prev,
                                          os_id: Number(os.users_id),
                                        }
                                      : prev
                                  );
                                }}
                                className={vessel?.os_id === Number(os) ? "bg-gray-600 font-bold" : ""}
                              >
                                {os.first_name} {os.last_name} (ID: {os.users_id})
                              </DropdownMenuItem>
                            ))}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex-grow text-sm/8">
                    <p>
                      <b>User ID:</b>{" "}
                      {vessel?.os_id ? vessel.os_id : <span className="text-gray-500 select-none">N/A</span>}
                    </p>
                    <p>
                      <b>OS Name:</b> {employees?.find((emp) => emp.users_id === vessel?.os_id)?.first_name}{" "}
                      {employees?.find((emp) => emp.users_id === vessel?.os_id)?.last_name}
                    </p>
                  </div>
                </>
              )}
            </CardContent>

            <CardFooter>
              <p> </p>
            </CardFooter>
          </Card>
        </div>
        <div>
          {isEditing ? (
            <>
              <Button variant="outline" className="w-20" onClick={handleCancel}>
                Cancel
              </Button>
              <Button variant="default" className="ml-2 w-26" onClick={handleSave}>
                Save
              </Button>
            </>
          ) : (
            <>
              <Button className="w-20" onClick={handleEdit}>
                <Pencil />
                Edit
              </Button>
              <Button variant="destructive" className="ml-2 w-26" onClick={handleDelete}>
                <Trash2 />
                Delete
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
