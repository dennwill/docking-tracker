"use client";

import { useState, useEffect } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { FLAG_STATES } from "@/lib/constants";
import { VesselFormState, Superintendent } from "@/lib/types";
import * as React from "react";
import { Check, ChevronsUpDown } from "lucide-react";

import { cn } from "@/lib/utils"; // Your utility for merging class names
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

const initialFormState: VesselFormState = {
  IMO: "",
  vessel_name: "",
  call_sign: "",
  flag_state: "",
  os_id: "",
  fleet: "",
  MMSI: "",
};

export default function AddVesselPage() {
  const [form, setForm] = useState<VesselFormState>(initialFormState);
  const [superintendents, setSuperintendents] = useState<Superintendent[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const fetchSuperintendents = async () => {
      try {
        const res = await fetch("/api/employees");
        if (!res.ok) {
          throw new Error("Failed to fetch employees");
        }
        const allEmployees: (Superintendent & { role: string })[] = await res.json();

        const osList = allEmployees.filter((emp) => emp.role === "Owner Superintendent");
        setSuperintendents(osList);
      } catch (error) {
        console.error(error);
        toast.error("Could not load list of superintendents.");
      }
    };

    fetchSuperintendents();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prevForm) => ({ ...prevForm, [name]: value }));
  };

  const handleSelectChange = (name: keyof VesselFormState, value: string) => {
    setForm((prevForm) => ({ ...prevForm, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    const submissionData = {
      ...form,
      IMO: parseInt(form.IMO, 10),
      os_id: parseInt(form.os_id, 10),
      MMSI: parseInt(form.MMSI, 10),
    };

    // Simple validation to check for NaN after conversion
    if (isNaN(submissionData.IMO) || isNaN(submissionData.os_id) || isNaN(submissionData.MMSI)) {
      toast.error("Please ensure IMO, MMSI, and PIC are valid numbers.");
      setIsLoading(false);
      return;
    }

    const promise = fetch("/api/vessels", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(submissionData),
    });

    console.log("Submitting vessel:", submissionData);
    toast.promise(promise, {
      loading: "Adding new vessel...",
      success: async (res) => {
        if (!res.ok) {
          const errorData = await res.json();
          throw new Error(errorData.error || "Failed to add vessel.");
        }

        const statusRes = await fetch("/api/status", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ IMO: submissionData.IMO, status: null, reason: null, target_date: null }), // Only send IMO
        });

        if (!statusRes.ok) {
          // If the status creation fails, inform the user. The vessel was still created.
          throw new Error("Vessel created, but failed to set its initial status.");
        }
        window.location.href = "/admin/vessels";
        return "Vessel added successfully!";
      },
      error: (err) => err.message,
      finally: () => setIsLoading(false),
    });
  };

  return (
    <div className="flex justify-center items-center p-4 md:p-8">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle>Add New Vessel</CardTitle>
          <CardDescription>Fill out the form below to register a new vessel in the system.</CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="vessel_name">Vessel Name</Label>
                <Input
                  id="vessel_name"
                  name="vessel_name"
                  placeholder="MV Voyager"
                  value={form.vessel_name}
                  onChange={handleChange}
                  required
                  disabled={isLoading}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="IMO">IMO Number</Label>
                <Input
                  id="IMO"
                  name="IMO"
                  type="number"
                  placeholder="9876543"
                  value={form.IMO}
                  onChange={handleChange}
                  required
                  disabled={isLoading}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="call_sign">Call Sign</Label>
                <Input
                  id="call_sign"
                  name="call_sign"
                  placeholder="5B-ABCD"
                  value={form.call_sign}
                  onChange={handleChange}
                  required
                  disabled={isLoading}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="MMSI">MMSI</Label>
                <Input
                  id="MMSI"
                  name="MMSI"
                  type="number"
                  placeholder="311000835"
                  value={form.MMSI}
                  onChange={handleChange}
                  required
                  disabled={isLoading}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="flag_state">Flag State</Label>
                <Popover open={open} onOpenChange={setOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={open}
                      className="w-full justify-between"
                      disabled={isLoading}
                    >
                      {form.flag_state
                        ? FLAG_STATES.find((flag) => flag.value === form.flag_state)?.label
                        : "Select a flag state..."}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                    <Command>
                      <CommandInput placeholder="Search flag states..." />
                      <CommandList>
                        <CommandEmpty>No flag state found.</CommandEmpty>
                        <CommandGroup>
                          {FLAG_STATES.map((flag) => (
                            <CommandItem
                              key={flag.value}
                              value={flag.value}
                              onSelect={(currentValue) => {
                                // handleSelectChange expects the value, not the label
                                handleSelectChange("flag_state", currentValue);
                                setOpen(false);
                              }}
                            >
                              <Check
                                className={cn(
                                  "mr-2 h-4 w-4",
                                  form.flag_state === flag.value ? "opacity-100" : "opacity-0"
                                )}
                              />
                              {flag.label}
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>
              <div className="space-y-2">
                <Label htmlFor="fleet">Fleet</Label>
                <Input
                  type="number"
                  id="fleet"
                  name="fleet"
                  value={form.fleet}
                  onChange={handleChange}
                  required
                  disabled={isLoading}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="os_id">Person in Charge (PIC)</Label>
              <Select
                name="os_id"
                value={form.os_id}
                onValueChange={(value) => handleSelectChange("os_id", value)}
                required
                disabled={isLoading}
              >
                <SelectTrigger id="os_id">
                  <SelectValue placeholder="Select a superintendent" />
                </SelectTrigger>
                <SelectContent>
                  {superintendents.length > 0 ? (
                    superintendents.map((os) => (
                      <SelectItem key={os.users_id} value={String(os.users_id)}>
                        {os.first_name} {os.last_name}
                      </SelectItem>
                    ))
                  ) : (
                    <SelectItem value="loading" disabled>
                      Loading...
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
          <CardFooter>
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Add Vessel"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
