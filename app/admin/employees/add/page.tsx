"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

// Import the Checkbox component
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { EmployeeFormState, Vessels } from "@/lib/types";

const initialFormState: EmployeeFormState = {
  first_name: "",
  last_name: "",
  email: "",
  phone_number: "",
  date_of_birth: "",
  sex: "",
  ships_assigned: [],
  role: "",
};

export default function AddEmployeesPage() {
  const [form, setForm] = useState<EmployeeFormState>(initialFormState);
  const [availableVessels, setAvailableVessels] = useState<Vessels[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  // Fetch Vessels data
  useEffect(() => {
    const fetchVessels = async () => {
      try {
        const res = await fetch("/api/vessels");
        if (!res.ok) {
          throw new Error("Failed to fetch vessels");
        }
        const data: Vessels[] = await res.json();
        setAvailableVessels(data);
      } catch (error) {
        console.error(error);
        // toast.error("Could not load vessel list.");
      }
    };

    fetchVessels();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prevForm) => ({ ...prevForm, [name]: value }));
  };

  const handleValueChange = (name: keyof EmployeeFormState, value: string) => {
    setForm((prevForm) => ({ ...prevForm, [name]: value as unknown }));
  };

  // --- Step 3: Handle Checklist Changes ---
  const handleShipAssignmentChange = (imo: number, checked: boolean | "indeterminate") => {
    setForm((prevForm) => {
      const currentAssigned = prevForm.ships_assigned;
      if (checked) {
        // Add the IMO to the array if it's not already there
        return { ...prevForm, ships_assigned: [...currentAssigned, imo] };
      } else {
        // Remove the IMO from the array
        return { ...prevForm, ships_assigned: currentAssigned.filter((id) => id !== imo) };
      }
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const res = await fetch("/api/employees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // The form state, including the ships_assigned array, is ready to be sent
        body: JSON.stringify(form),
      });

      console.log(res);

      if (res.ok) {
        toast.success("Employee added successfully!");
        console.log("Employee added:", form);
        setForm(initialFormState);
        router.push("/admin/employees");
        router.refresh();
      } else {
        const errorData = await res.json();
        alert(`Failed to add employee: ${errorData.message || "Unknown error"}`);
      }
    } catch (error) {
      console.error("Submission error:", error);
      alert("An unexpected error occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex justify-center items-center p-4 md:p-8">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle>Add New Employee</CardTitle>
          <CardDescription>Fill out the form below to add a new employee to the system.</CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-6">
            {/* ... other form fields (first name, last name, etc.) ... */}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="first_name">First Name</Label>
                <Input
                  id="first_name"
                  name="first_name"
                  placeholder="John"
                  value={form.first_name}
                  onChange={handleChange}
                  required
                  disabled={isLoading}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="last_name">Last Name</Label>
                <Input
                  id="last_name"
                  name="last_name"
                  placeholder="Doe"
                  value={form.last_name}
                  onChange={handleChange}
                  required
                  disabled={isLoading}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="john.doe@example.com"
                value={form.email}
                onChange={handleChange}
                required
                disabled={isLoading}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="phone_number">Phone Number</Label>
                <Input
                  id="phone_number"
                  name="phone_number"
                  type="tel"
                  placeholder="+62 123 4567 890"
                  value={form.phone_number}
                  onChange={handleChange}
                  required
                  disabled={isLoading}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="date_of_birth">Date of Birth</Label>
                <Input
                  id="date_of_birth"
                  name="date_of_birth"
                  type="date"
                  value={form.date_of_birth}
                  onChange={handleChange}
                  required
                  disabled={isLoading}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Sex</Label>
              <RadioGroup
                name="sex"
                value={form.sex}
                onValueChange={(value) => handleValueChange("sex", value)}
                className="flex items-center space-x-4"
                required
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Male" id="sex-male" disabled={isLoading} />
                  <Label htmlFor="sex-male">Male</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Female" id="sex-female" disabled={isLoading} />
                  <Label htmlFor="sex-female">Female</Label>
                </div>
              </RadioGroup>
            </div>

            <div className="space-y-2">
              <Label htmlFor="role">Role</Label>
              <Select
                name="role"
                value={form.role}
                onValueChange={(value) => handleValueChange("role", value)}
                required
                disabled={isLoading}
              >
                <SelectTrigger id="role">
                  <SelectValue placeholder="Select a role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Owner Superintendent">Owner Superintendent</SelectItem>
                  <SelectItem value="Port Captain">Port Captain</SelectItem>
                  <SelectItem value="Port Engine">Port Engine</SelectItem>
                  <SelectItem value="Electrician">Electrician</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* --- Step 4: Render the Checklist --- */}
            <div className="space-y-3">
              <Label>Assign Ships</Label>
              {availableVessels.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 rounded-md border p-4">
                  {availableVessels.map((vessel) => (
                    <div key={vessel.IMO} className="flex items-center space-x-2">
                      <Checkbox
                        id={`ship-${vessel.IMO}`}
                        checked={form.ships_assigned.includes(vessel.IMO)}
                        onCheckedChange={(checked) => handleShipAssignmentChange(vessel.IMO, checked)}
                        disabled={isLoading}
                      />
                      <Label htmlFor={`ship-${vessel.IMO}`} className="font-normal">
                        {vessel.vessel_name}
                      </Label>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">Loading vessels...</p>
              )}
            </div>
          </CardContent>
          <CardFooter>
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Add Employee"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
