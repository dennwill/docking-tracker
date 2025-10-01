"use client";

import { useState, useEffect } from "react";
import { Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { Status } from "@/lib/types";
import { useRouter } from "next/navigation";
import { Superintendent, Vessels, DockingFormState } from "@/lib/types";
import { DOCKING_TYPES } from "@/lib/constants";

// The initial empty state for the form
const initialFormState: DockingFormState = {
  IMO: "",
  vessel_name: "",
  type: "",
  reason: "",
  shipyard: "",
  est_start_date: "",
  est_completion_date: "",
  os_id: "",
};

export default function AddDockingPage() {
  const [form, setForm] = useState<DockingFormState>(initialFormState);
  const [availableVessels, setAvailableVessels] = useState<Vessels[]>([]);
  const [superintendents, setSuperintendents] = useState<Superintendent[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isDataLoading, setIsDataLoading] = useState(true);
  const [status, setStatus] = useState<Status[]>([]);
  const router = useRouter();

  // --- Data Fetching ---
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [vesselsRes, employeesRes, statusRes, dockingJobsRes] = await Promise.all([
          fetch("/api/vessels"),
          fetch("/api/employees"),
          fetch("/api/status"),
          fetch("/api/docking"),
        ]);

        if (!vesselsRes.ok || !employeesRes.ok || !statusRes || !dockingJobsRes.ok) {
          throw new Error("Failed to fetch initial data.");
        }

        const vesselsData: Vessels[] = await vesselsRes.json();
        const employeesData: Superintendent[] = await employeesRes.json();
        const statusData: Status[] = await statusRes.json();
        const dockingJobsData: { IMO: number }[] = await dockingJobsRes.json();

        const dockedVesselIMOs = new Set(dockingJobsData.map((job) => job.IMO));

        const availableVesselsData = vesselsData.filter((vessel) => !dockedVesselIMOs.has(vessel.IMO));

        setAvailableVessels(availableVesselsData);
        setSuperintendents(employeesData.filter((emp) => emp.role === "Owner Superintendent"));
        setStatus(statusData);
      } catch (error) {
        console.error(error);
        toast.error("Could not load required data (vessels, employees, docking jobs).");
      } finally {
        setIsDataLoading(false);
      }
    };
    fetchData();
  }, []);

  // --- Form Handlers ---
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name: keyof DockingFormState, value: string) => {
    const updatedForm = { ...form, [name]: value };

    // If the user selects an IMO, automatically fill the vessel name
    if (name === "IMO") {
      const selectedVessel = availableVessels.find((v) => v.IMO === Number(value));
      if (selectedVessel) {
        updatedForm.vessel_name = selectedVessel.vessel_name;
      }
    }

    setForm(updatedForm);
  };

  // --- Form Submission ---
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Convert string IDs to numbers for the backend
    const submissionData = {
      ...form,
      IMO: Number(form.IMO),
      os_id: Number(form.os_id),
    };

    const promise = fetch("/api/docking", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(submissionData),
    });

    toast.promise(promise, {
      loading: "Initiating docking job...",
      success: async (res) => {
        if (!res.ok) {
          toast.error("Failed to create docking job.");
        }

        console.log("submission Data IMO: ", submissionData.IMO);
        const promise = fetch("/api/status/initiate-docking", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ IMO: submissionData.IMO }),
        });

        promise
          .then((response) => {
            if (!response.ok) {
              // This will catch the 409 Conflict error if the status wasn't "Not Set"
              console.error(`Failed with status: ${response.status}`);
            }
            return response.json();
          })
          .then((data) => {
            if (data.error) {
              console.error("API Error:", data.error);
            } else {
              console.log("Successfully initiated docking:", data);
            }
          })
          .catch((error) => {
            console.error("Fetch Error:", error);
          });

        router.push("/admin/docking");
        return "Docking job initiated successfully!";
      },
      // error: (err) => err.message,
      finally: () => setIsLoading(false),
    });
  };

  console.log("Status:", status);
  return (
    <div className="flex justify-center items-center p-4 md:p-8">
      <form onSubmit={handleSubmit} className="w-full max-w-4xl">
        <Card>
          <CardHeader>
            <CardTitle>Initiate Docking</CardTitle>
            <CardDescription>Fill out the details below to create a new docking job.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-8">
            {/* Docking Details Section */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Docking Details</h3>
              <Separator />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                <div className="space-y-2">
                  <Label htmlFor="IMO">IMO No.</Label>
                  <Select
                    name="IMO"
                    value={form.IMO}
                    onValueChange={(value) => handleSelectChange("IMO", value)}
                    required
                    disabled={isLoading || isDataLoading}
                  >
                    <SelectTrigger id="IMO">
                      <SelectValue placeholder="Select a vessel by IMO" />
                    </SelectTrigger>
                    <SelectContent>
                      {isDataLoading ? (
                        <SelectItem value="loading" disabled>
                          Loading vessels...
                        </SelectItem>
                      ) : availableVessels.length > 0 ? (
                        availableVessels.map((v) => (
                          <SelectItem key={v.IMO} value={String(v.IMO)}>
                            {v.IMO} - {v.vessel_name}
                          </SelectItem>
                        ))
                      ) : (
                        <SelectItem value="none" disabled>
                          {/* <CircleOff /> */}
                          No vessels available for docking
                        </SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="vessel_name">Vessel</Label>
                  <Input
                    id="vessel_name"
                    name="vessel_name"
                    value={form.vessel_name}
                    placeholder="Select an IMO to populate"
                    readOnly
                    disabled
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="type">Docking Type</Label>
                  <Select
                    name="type"
                    value={form.type}
                    onValueChange={(value) => handleSelectChange("type", value)}
                    required
                    disabled={isLoading}
                  >
                    <SelectTrigger id="type">
                      <SelectValue placeholder="Select a docking type" />
                    </SelectTrigger>
                    <SelectContent>
                      {DOCKING_TYPES.map((type) => (
                        <SelectItem key={type} value={type}>
                          {type}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Timeline Section */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Timeline and Details</h3>
              <Separator />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="reason">Reason for Docking</Label>
                  <Input
                    id="reason"
                    name="reason"
                    value={form.reason}
                    onChange={handleChange}
                    required
                    disabled={isLoading}
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="shipyard">Shipyard Name</Label>
                  <Input
                    id="shipyard"
                    name="shipyard"
                    value={form.shipyard}
                    onChange={handleChange}
                    required
                    disabled={isLoading}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="est_start_date">Estimated Off-Hire: Start Date</Label>
                  <Input
                    id="est_start_date"
                    name="est_start_date"
                    type="date"
                    value={form.est_start_date}
                    onChange={handleChange}
                    required
                    disabled={isLoading}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="est_completion_date">Estimated Off-Hire: Completion Date</Label>
                  <Input
                    id="est_completion_date"
                    name="est_completion_date"
                    type="date"
                    value={form.est_completion_date}
                    onChange={handleChange}
                    required
                    disabled={isLoading}
                  />
                </div>
              </div>
            </div>

            {/* Personnel Section */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Personnel</h3>
              <Separator />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                <div className="space-y-2">
                  <Label htmlFor="os_id">Owner Superintendent</Label>
                  <Select
                    name="os_id"
                    value={form.os_id}
                    onValueChange={(value) => handleSelectChange("os_id", value)}
                    required
                    disabled={isLoading || isDataLoading}
                  >
                    <SelectTrigger id="os_id">
                      <SelectValue placeholder="Select a superintendent" />
                    </SelectTrigger>
                    <SelectContent>
                      {isDataLoading ? (
                        <SelectItem value="loading" disabled>
                          Loading personnel...
                        </SelectItem>
                      ) : (
                        superintendents.map((os) => (
                          <SelectItem key={os.users_id} value={String(os.users_id)}>
                            {os.first_name} {os.last_name}
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex justify-end">
            <Button type="submit" disabled={isLoading}>
              {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
              Save
            </Button>
          </CardFooter>
        </Card>
      </form>
    </div>
  );
}
