"use client";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useParams } from "next/navigation";
import { useState, useEffect, ChangeEvent, useMemo } from "react";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { Briefcase, User, Pencil, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { CheckIcon, ChevronsUpDownIcon } from "lucide-react";
import { SavingPopup, Success } from "@/components/ui/popups";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { ROLE_CHOICES } from "@/lib/constants";
import { Employees, Vessels } from "@/lib/types";
import { toast } from "sonner";

export default function EmployeeDetailsPage() {
  // States
  const [originalEmployee, setOriginalEmployee] = useState<Employees | null>(null);
  const [employee, setEmployee] = useState<Employees | null>(null);
  const [vessels, setVessels] = useState<Vessels[]>([]);

  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");

  const [loading, setLoading] = useState<boolean>(true);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const router = useRouter();
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [isSuccessful, setIsSuccessful] = useState<boolean>(false);

  // Variables
  const params = useParams();
  const employeeId = params.id as string;

  // Data Fetching
  useEffect(() => {
    // Guard clause: Don't run the effect if employeeId isn't available yet.
    if (!employeeId) {
      return;
    }

    const fetchPageData = async () => {
      setLoading(true);

      try {
        const [employeeRes, vesselsRes] = await Promise.all([
          fetch(`/api/employees/${employeeId}`),
          fetch("/api/vessels"),
        ]);

        if (!employeeRes.ok) {
          throw new Error(`Failed to fetch employee. Status: ${employeeRes.status}`);
        }
        if (!vesselsRes.ok) {
          throw new Error(`Failed to fetch vessels data. Status: ${vesselsRes.status}`);
        }

        const employeeData: Employees = await employeeRes.json();
        const vesselsData = await vesselsRes.json();

        setEmployee(employeeData);
        setOriginalEmployee(employeeData);
        setVessels(vesselsData);

        if (employeeData?.role) {
          setValue(employeeData.role);
        }
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "An unexpected error occurred.");
        setEmployee(null);
        setVessels([]);
      } finally {
        setLoading(false);
      }
    };

    fetchPageData();
  }, [employeeId]);
  // Event Handlers
  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleCancel = () => {
    setEmployee(originalEmployee);
    setIsEditing(false);
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (employee) {
      setEmployee((prev) => (prev ? { ...prev, [name]: value } : null));
    }
  };

  const handleSave = async () => {
    if (!employee) return;

    try {
      setIsSaving(true);
      const res = await fetch(`/api/employees/${employeeId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...employee,
          ships_assigned: employee.ships_assigned,
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to update employee data.");
      }

      // const updatedEmployee = await res.json();
      setEmployee(employee);
      setOriginalEmployee(employee);
      setIsEditing(false);
      setIsSuccessful(true);
      setTimeout(() => {
        setIsSuccessful(false);
      }, 3000);

      // router.refresh();
    } catch (err) {
      if (err instanceof Error) {
        toast.error(err.message);
      }
    } finally {
      setIsSaving(false);
    }
  };

  console.log(JSON.stringify(employee));

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this employee?")) return;

    try {
      const res = await fetch(`/api/employees/${employeeId}`, {
        method: "DELETE",
      });

      if (res.ok) {
        router.push("/admin/employees");
        toast.success("Employee successfully deleted.");
      } else {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed to delete employee.");
      }
    } catch (err) {
      if (err instanceof Error) {
        toast.error(err.message);
        console.error("Deletion error:", err.message);
      }
    }
  };

  const vesselNameMap = useMemo(() => {
    const map = new Map<number, string>();
    vessels.forEach((vessel) => {
      map.set(vessel.IMO, vessel.vessel_name);
    });
    return map;
  }, [vessels]);

  const handleShipAssignmentChange = (imo: number, isChecked: boolean) => {
    if (!employee) return;

    const currentAssignedIMOs = employee?.ships_assigned || [];
    let updatedIMOs: number[];
    if (isChecked) {
      updatedIMOs = [...currentAssignedIMOs, imo];
    } else {
      updatedIMOs = currentAssignedIMOs.filter((id) => id !== imo);
    }

    //Update component main state
    setEmployee({ ...employee, ships_assigned: updatedIMOs });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-400 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading employee details...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* ----------Popups--------- */}
      {isSaving && (
        <div>
          <SavingPopup />
        </div>
      )}
      {isSuccessful && (
        <div>
          <Success />
        </div>
      )}
      {/* ----------------------- */}
      <div className="flex min-h-screen items-center justify-center p-6">
        <div className="flex flex-col gap-4 w-full max-w-4xl">
          <h1 className="text-2xl font-bold tracking-tight text-center">Employee Details</h1>

          <div className="flex flex-col md:flex-row gap-6 items-stretch w-full max-w-4xl">
            <Card className="flex flex-col w-full">
              <CardHeader>
                <CardTitle>
                  <User />
                  <br></br>Personal Information
                </CardTitle>
                <CardDescription>Personal details about this employee</CardDescription>
              </CardHeader>
              <CardContent>
                {isEditing ? (
                  <>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="grid gap-2">
                        <Label htmlFor="first_name">First Name</Label>
                        <Input
                          type="text"
                          id="first_name"
                          name="first_name"
                          value={employee?.first_name || ""}
                          onChange={handleChange}
                          required
                        ></Input>
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="last_name">Last Name</Label>
                        <Input
                          type="text "
                          id="last_name"
                          name="last_name"
                          value={employee?.last_name || ""}
                          onChange={handleChange}
                        ></Input>
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="email">Email</Label>
                        <Input
                          type="email "
                          id="email"
                          name="email"
                          value={employee?.email || ""}
                          onChange={handleChange}
                        ></Input>
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="phone_number">Phone Number</Label>
                        <Input
                          type="number "
                          id="phone_number"
                          name="phone_number"
                          value={employee?.phone_number || ""}
                          onChange={handleChange}
                        ></Input>
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="date_of_birth">Date of Birth</Label>
                        <Input
                          type="date"
                          id="date_of_birth"
                          name="date_of_birth"
                          value={employee?.date_of_birth || ""}
                          onChange={handleChange}
                        ></Input>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex-grow text-sm/8">
                      <p>
                        <b>User ID:</b>{" "}
                        {employee?.users_id ? (
                          employee?.users_id
                        ) : (
                          <span className="text-gray-500 select-none">N/A</span>
                        )}
                      </p>
                      <p>
                        <b>Full Name:</b>{" "}
                        {employee?.first_name ? (
                          employee?.first_name
                        ) : (
                          <span className="text-gray-500 select-none">N/A</span>
                        )}{" "}
                        {employee?.last_name ? (
                          employee?.last_name
                        ) : (
                          <span className="text-gray-500 select-none">N/A</span>
                        )}
                      </p>
                      <p>
                        <b>Email:</b>{" "}
                        {employee?.email ? employee?.email : <span className="text-gray-500 select-none">N/A</span>}
                      </p>
                      <p>
                        <b>Phone Number:</b>{" "}
                        {employee?.phone_number ? (
                          employee?.phone_number
                        ) : (
                          <span className="text-gray-500 select-none">N/A</span>
                        )}
                      </p>
                      <p>
                        <b>Date of Birth:</b>{" "}
                        {employee?.date_of_birth ? (
                          employee?.date_of_birth
                        ) : (
                          <span className="text-gray-500 select-none">N/A</span>
                        )}
                      </p>
                    </div>
                  </>
                )}
              </CardContent>

              <CardFooter>
                <p> </p>
              </CardFooter>
            </Card>

            <Card className="flex flex-col w-full">
              <CardHeader>
                <CardTitle>
                  <Briefcase />
                  <br></br>Work Information
                </CardTitle>
                <CardDescription>Details about this employee%apos;s work</CardDescription>
              </CardHeader>
              <CardContent>
                {isEditing ? (
                  <>
                    <div className="grid grid-cols-2 text-sm/8 gap-4">
                      <div>
                        <Label htmlFor="joined_at">Joined at</Label>
                        <Input
                          type="date"
                          id="joined_at"
                          name="joined_at"
                          value={employee?.joined_at || ""}
                          onChange={handleChange}
                        ></Input>
                      </div>

                      <div>
                        <Label htmlFor="role">Role</Label>
                        <Popover open={open} onOpenChange={setOpen}>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              role="combobox"
                              aria-expanded={open}
                              className="w-[200px] justify-between"
                            >
                              {value ? ROLE_CHOICES.find((choice) => choice.value === value)?.label : "Select role..."}
                              <ChevronsUpDownIcon className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-[200px] p-0">
                            <Command>
                              <CommandInput placeholder="Search framework..." />
                              <CommandList>
                                <CommandEmpty>No framework found.</CommandEmpty>
                                <CommandGroup>
                                  {ROLE_CHOICES.map((choice) => (
                                    <CommandItem
                                      key={choice.value}
                                      value={choice.value}
                                      onSelect={(currentValue) => {
                                        const newValue = currentValue === value ? "" : currentValue;
                                        setValue(newValue);
                                        setEmployee((prev) => (prev ? { ...prev, role: newValue } : null));
                                        setOpen(false);
                                      }}
                                    >
                                      <CheckIcon
                                        className={cn(
                                          "mr-2 h-4 w-4",
                                          value === choice.value ? "opacity-100" : "opacity-0"
                                        )}
                                      />
                                      {choice.label}
                                    </CommandItem>
                                  ))}
                                </CommandGroup>
                              </CommandList>
                            </Command>
                          </PopoverContent>
                        </Popover>
                      </div>

                      <div>
                        <span className="font-semibold">Ships Assigned</span>
                        {vessels.map((vessel) => (
                          <div key={vessel.IMO}>
                            <Checkbox
                              id={String(vessel.IMO)}
                              checked={employee?.ships_assigned?.includes(vessel.IMO) ?? false}
                              onCheckedChange={(isChecked: boolean) => {
                                handleShipAssignmentChange(vessel.IMO, isChecked);
                              }}
                            ></Checkbox>
                            <Label htmlFor={String(vessel.IMO)} className="px-2">
                              {vessel.vessel_name}
                            </Label>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex-grow text-sm/8">
                      <p>
                        <b>Joined at:</b> {""}
                        {employee?.joined_at ? (
                          employee.joined_at
                        ) : (
                          <span className="text-gray-500 select-none">N/A</span>
                        )}
                      </p>

                      <p>
                        <b>Role:</b> {employee?.role}
                      </p>
                      <div>
                        <strong>Ships Assigned:</strong>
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
                    </div>
                  </>
                )}
              </CardContent>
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
    </>
  );
}
