"use client";
import { useParams } from "next/navigation";
import { useState, useEffect } from "react";
import { ErrorPopup } from "@/components/ui/popups";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Pencil, X, Check, ChevronUp, CircleOff, CheckIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { DockingJobs, JobSubtasks, TaskCategories, TasksTemplate, SubtaskTemplate, Employees } from "@/lib/types";

// type Employees = {
//   users_id: number;
//   first_name: string;
//   last_name: string;
//   email: string;
//   phone_number: string;
//   date_of_birth: string;
//   sex: string;
//   ships_assigned: JSON;
//   role: string;
// };

export default function DockingDetails() {
  const [dockingJob, setDockingJob] = useState<DockingJobs | null>(null);
  const [activeTab, setActiveTab] = useState("");
  const [taskCategories, setTaskCategories] = useState<TaskCategories[]>([]);
  const [tasksTemplate, setTasksTemplate] = useState<TasksTemplate[]>([]);
  const [subtasksTemplate, setSubtasksTemplate] = useState<SubtaskTemplate[]>([]);
  const [employees, setEmployees] = useState<Employees[]>([]);
  const [jobSubtasks, setJobSubtasks] = useState<JobSubtasks[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [editingJobSubtaskId, setEditingJobSubtaskId] = useState<number | null>(null);
  const [originalEditingJobSubtaskId, setOriginalEditingJobSubtaskId] = useState<JobSubtasks | null>(null);
  const [isSaving, setIsUpdating] = useState<boolean>(false);
  const [isEditingOverview, setIsEditingOverview] = useState<boolean>(false);
  const [originalEditingOverview, setOriginalEditingOverview] = useState<DockingJobs | null>(null);
  const [isSuccessful, setIsSuccessful] = useState<boolean>(false);

  const params = useParams();
  const dockingId = params.id as string;
  const router = useRouter();

  useEffect(() => {
    {
      /* Fetch all necessary data in parallel */
    }
    async function fetchAllData() {
      try {
        const [dockingJobRes, taskCategoriesRes, tasksTemplateRes, subtasksTemplateRes, jobSubtasksRes, employeesRes] =
          await Promise.all([
            fetch(`/api/docking/${dockingId}`),
            fetch(`/api/docking/task_categories/`),
            fetch(`/api/docking/tasks_template/`),
            fetch(`/api/docking/subtasks_template/`),
            fetch(`/api/docking/job_subtasks?job_id=${dockingId}`),
            fetch(`/api/employees/`),
          ]);

        if (!dockingJobRes.ok) throw new Error("Failed to fetch docking job.");
        if (!taskCategoriesRes.ok) throw new Error("Failed to fetch task categories.");
        if (!tasksTemplateRes.ok) throw new Error("Failed to fetch tasks template.");
        if (!subtasksTemplateRes.ok) throw new Error("Failed to fetch subtasks template.");
        if (!jobSubtasksRes.ok) throw new Error("Failed to fetch job subtasks.");
        if (!employeesRes.ok) throw new Error("Failed to fetch job subtasks.");

        const dockingJob = await dockingJobRes.json();
        const taskCategories = await taskCategoriesRes.json();
        const tasksTemplate = await tasksTemplateRes.json();
        const subtasksTemplate = await subtasksTemplateRes.json();
        const jobSubtasks = await jobSubtasksRes.json();
        const employees = await employeesRes.json();

        setDockingJob(dockingJob);
        setTaskCategories(taskCategories);
        setTasksTemplate(tasksTemplate);
        setSubtasksTemplate(subtasksTemplate);
        setJobSubtasks(jobSubtasks);
        setEmployees(employees);

        setIsLoading(false);
      } catch (error) {
        console.error(error);
      }
    }

    fetchAllData();
  }, [dockingId]);

  useEffect(() => {
    {
      /* Set the first tab as active by default */
    }
    if (!activeTab && taskCategories.length > 0) {
      setActiveTab(taskCategories[0].category_name);
    }
  }, [taskCategories, activeTab]);

  {
    /* --- Event Handlers --- */
  }

  const handleCreateAndEditSubtask = async (subtaskTemplateId: number) => {
    const promise = fetch(`/api/docking/job_subtasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        job_id: Number(dockingId),
        subtask_template_id: subtaskTemplateId,
      }),
    });

    toast.promise(promise, {
      loading: "Creating subtask entry...",
      success: async (res) => {
        if (!res.ok) {
          throw new Error("Failed to create subtask entry.");
        }
        const newJobSubtask: JobSubtasks = await res.json();

        // Add the new subtask to the local state so the UI updates
        setJobSubtasks((prev) => [...prev, newJobSubtask]);

        // Immediately enter edit mode for the newly created subtask
        setEditingJobSubtaskId(newJobSubtask.job_subtask_id);
        setOriginalEditingJobSubtaskId({ ...newJobSubtask });

        return "Entry created. You can now edit the details.";
      },
      error: "Error: Could not create subtask entry.",
    });
  };

  const handleMarkAsDone = async () => {
    if (!window.confirm(`Are you sure you want to mark this docking job as done? This action cannot be undone.`))
      return;

    try {
      const res = await fetch(`/api/docking/${dockingId}`, {
        method: "DELETE",
      });

      if (res.ok) {
        console.log("submission Data IMO: ", dockingJob?.vessels.IMO);
        const promise = fetch("/api/status/mark-as-done", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ IMO: dockingJob?.vessels.IMO }),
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

        // window.location.href = "/admin/docking";
        router.push("/admin/docking");
        return "Docking job initiated successfully!";

        console.log("Marked as done succesfully.");
      } else {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed to mark this docking job as done.");
      }
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
        console.error("Deletion error:", err.message);
      }
    }
  };

  const handleJobSubtaskSave = async () => {
    if (!editingJobSubtaskId) return;
    const editedSubtask = jobSubtasks.find((js) => js.job_subtask_id === editingJobSubtaskId);
    if (!editedSubtask) return;

    try {
      setIsUpdating(true);
      const res = await fetch(`/api/docking/job_subtasks/${editingJobSubtaskId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editedSubtask),
      });

      if (!res.ok) {
        throw new Error("Failed to update subtask data for this docking job.");
      }

      // Optionally refresh data here
      setEditingJobSubtaskId(null);
      setIsSuccessful(true);
      setTimeout(() => {
        setIsSuccessful(false);
      }, 3000); // Hide after 3 seconds
      // router.refresh();
    } catch (err) {
      if (err instanceof Error) setError(err.message);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleOverviewSave = async () => {
    // if (!editingJobSubtaskId) return;
    const editedOverview = dockingJob?.job_id;
    if (!editedOverview) return;

    try {
      setIsUpdating(true);
      const res = await fetch(`/api/docking/${editedOverview}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dockingJob),
      });

      if (!res.ok) {
        throw new Error("Failed to update overview.");
      }

      // Optionally refresh data here
      setIsEditingOverview(false);
      setIsSuccessful(true);
      setTimeout(() => {
        setIsSuccessful(false);
      }, 3000); // Hide after 3 seconds
    } catch (err) {
      if (err instanceof Error) setError(err.message);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleJobSubtaskChange = (id: number, field: string, value: unknown) => {
    // Change 'any'
    setJobSubtasks((prev) => prev.map((js) => (js.job_subtask_id === id ? { ...js, [field]: value } : js)));
  };

  const handleCancel = () => {
    if (originalEditingJobSubtaskId) {
      setJobSubtasks((prev) =>
        prev.map((js) =>
          js.job_subtask_id === originalEditingJobSubtaskId.job_subtask_id ? originalEditingJobSubtaskId : js
        )
      );
    }
    setEditingJobSubtaskId(null);
    setOriginalEditingJobSubtaskId(null);
  };

  const handleOverviewCancel = () => {
    if (originalEditingOverview) {
      setDockingJob(originalEditingOverview);
    }
    setIsEditingOverview(false);
    setOriginalEditingOverview(null);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-400 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading job subtask details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="px-8 md:px-16 lg:px-24 xl:px-28 py-8 w-full">
      {/* ------------------- Popups --------------------- */}
      {isSaving && (
        <div>
          {/* <SavingPopup /> */}
          {toast.info("Saving changes..")}
        </div>
      )}
      {isSuccessful && (
        <div>
          {toast.success("Changes saved successfully!")}
          {/* <Success /> */}
        </div>
      )}
      {error && (
        <div>
          <ErrorPopup message={error} />
        </div>
      )}
      {/* ------------------------------------------------ */}

      <h1 className="text-2xl font-bold tracking-tight text-center mt-10">Docking</h1>
      <p className="text-center tracking-tight">View the ships that are currently docked.</p>

      <div>
        {" "}
        {/* Div 1: Overview */}
        <div className="flex flex-row justify-between items-center">
          <h2 className="text-xl mx-20 my-5 font-bold">Overview</h2>
          <Button variant="default" className="mx-20 bg-green-400" onClick={handleMarkAsDone}>
            <CheckIcon />
            Mark as done
          </Button>
        </div>
        <Card className="mx-20 my-5 py-5">
          <CardContent>
            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-6">
              <div className="grid grid-cols-2 w-50 h-48">
                {isEditingOverview ? (
                  <>
                    <div>
                      <strong>Vessel:</strong>
                      <Input
                        type="text"
                        value={dockingJob?.vessels.vessel_name || ""}
                        onChange={(e) =>
                          setDockingJob((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  vessels: {
                                    ...prev.vessels,
                                    vessel_name: e.target.value,
                                  },
                                }
                              : prev
                          )
                        }
                        className="w-50"
                        disabled
                      />
                      <br />

                      <strong>IMO: </strong>
                      <Input
                        type="number"
                        value={dockingJob?.vessels.IMO || ""}
                        onChange={(e) =>
                          setDockingJob((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  vessels: {
                                    ...prev.vessels,
                                    IMO: Number(e.target.value),
                                  },
                                }
                              : prev
                          )
                        }
                        disabled
                        className="w-32"
                      />
                      <br />
                    </div>
                    <div>
                      <strong>Type: </strong>
                      <Input
                        type="text"
                        value={dockingJob?.type || ""}
                        onChange={(e) =>
                          setDockingJob((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  type: e.target.value,
                                }
                              : prev
                          )
                        }
                        className="w-64"
                      />
                      <br />

                      <strong>PIC ID: </strong>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="outline" className="flex items-center">
                            <span>
                              {employees.find((emp) => emp.users_id === dockingJob?.os_id)?.first_name}{" "}
                              {employees.find((emp) => emp.users_id === dockingJob?.os_id)?.last_name}
                            </span>
                            <ChevronUp />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                          <DropdownMenuLabel>OS</DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          {employees
                            .filter((filteredEmployee) => filteredEmployee.role === "Owner Superintendent")
                            .map((os) => (
                              <DropdownMenuItem
                                key={os.users_id}
                                onClick={() => {
                                  setDockingJob((prev) =>
                                    prev
                                      ? {
                                          ...prev,
                                          os_id: Number(os.users_id),
                                        }
                                      : prev
                                  );
                                }}
                                className={dockingJob?.os_id === Number(os) ? "bg-gray-600 font-bold" : ""}
                              >
                                {os.first_name} {os.last_name} (ID: {os.users_id})
                              </DropdownMenuItem>
                            ))}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                    <div className="flex flex-row justify-center">
                      <Button variant="default" className="w-10 bg-green-500" onClick={handleOverviewSave}>
                        <Check />
                      </Button>
                      <Button variant="destructive" className="ml-2 w-10" onClick={handleOverviewCancel}>
                        <X />
                      </Button>
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <strong>Vessel: </strong>
                      <br />
                      {dockingJob?.vessels.vessel_name} <br />
                      <br />
                      <strong>IMO: </strong>
                      <br />
                      {dockingJob?.vessels.IMO} <br />
                    </div>
                    <div>
                      <strong>Type:</strong>
                      <br />
                      {dockingJob?.type} <br />
                      <br />
                      <strong>PIC</strong>
                      <br />
                      <p>
                        {employees.find((emp) => emp.users_id === dockingJob?.os_id)?.first_name}{" "}
                        {employees.find((emp) => emp.users_id === dockingJob?.os_id)?.last_name}
                      </p>
                    </div>
                    <div className="flex flex-row justify-left">
                      <Button
                        className="w-10"
                        onClick={() => {
                          setIsEditingOverview(true);
                          setOriginalEditingOverview(dockingJob ? { ...dockingJob } : null);
                        }}
                      >
                        <Pencil />
                      </Button>
                      {/* <Button variant="destructive" className="ml-2 w-10" onClick={handleDelete}>
                        <Trash2 />
                      </Button> */}
                    </div>
                  </>
                )}
              </div>

              <Separator orientation="vertical" />
              <div className="p-2">
                <div className="p-1">
                  {" "}
                  {/* Soft code this section later */}
                  <strong>Total Subtasks</strong>
                  <p>{subtasksTemplate.length}</p>
                </div>
                <div className="p-1">
                  <strong>Subtasks Done</strong>
                  <p>
                    {jobSubtasks.filter((jobSubtask) => jobSubtask.status === "Completed").length} (
                    {(
                      (jobSubtasks.filter((jobSubtask) => jobSubtask.status === "Completed").length /
                        subtasksTemplate.length) *
                      100
                    ).toFixed(2)}
                    % )
                  </p>
                  <div>
                    <Progress
                      value={
                        (jobSubtasks.filter((jobSubtask) => jobSubtask.status === "Completed").length /
                          subtasksTemplate.length) *
                        100
                      }
                      className="w-40"
                    />
                  </div>
                </div>

                {/* <div className="p-1"> 
                            <strong>Outstanding</strong>
                            <p>{jobSubtasks.filter(jobSubtask => (
                                jobSubtask.status !== "Completed"
                            )).length} ({((jobSubtasks.filter(jobSubtask => (
                                jobSubtask.status !== "Completed"
                            )).length / subtasksTemplate.length) * 100).toFixed(2)}%
                            )</p>
                            <div><Progress value={50} className="w-40"/></div>
                        </div> */}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div>
        {" "}
        {/* Div 2: Project Joblist */}
        <h2 className="text-xl mx-20 my-5 font-bold">Project Joblist</h2>
        <div className="mx-20 my-5 py-5">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="h-auto flex-wrap w-[80%]">
              {taskCategories.map((category) => (
                <TabsTrigger key={category.category_id} value={category.category_name}>
                  {category.category_name}
                </TabsTrigger>
              ))}
            </TabsList>

            {taskCategories.map((category) => (
              <TabsContent key={category.category_id} value={category.category_name}>
                {tasksTemplate
                  .filter((task) => task.category_id === category.category_id)
                  .map((filteredTask) => {
                    // Get subtasks for this task
                    const subtasksForTask = subtasksTemplate.filter(
                      (st) => st.task_template_id === filteredTask.task_template_id
                    );
                    return (
                      <Card className="my-10 w-full" key={filteredTask.task_template_id}>
                        <CardContent>
                          <div key={filteredTask.task_template_id} className="my-10">
                            {/* Task name as a heading */}
                            <div className="font-semibold text-left mb-2">Task: {filteredTask.task_name}</div>
                            {/* Subtasks rows */}
                            <div className="grid grid-cols-6 gap-6">
                              <div className="font-semibold text-center">Subtask</div>
                              <div className="font-semibold text-center">Planned Dates</div>
                              <div className="font-semibold text-center">Realization Dates</div>
                              <div className="font-semibold text-center">Status</div>
                              <div className="font-semibold text-center">Progress</div>
                            </div>
                            {subtasksForTask.length === 0 && (
                              <div className="ml-5 text-center flex flex-col items-center justify-center align-items my-10 text-gray-400">
                                <CircleOff size="48px" className="m-6" />
                                No subtasks found.
                              </div>
                            )}
                            {subtasksForTask.map((filteredSubtask) => {
                              // Find job subtask for this subtask
                              const jobSubtask = jobSubtasks.find(
                                (js) => js.subtask_template_id === filteredSubtask.subtask_template_id
                              );

                              const isCurrentlyEditing = editingJobSubtaskId === jobSubtask?.job_subtask_id;
                              return (
                                <div key={filteredSubtask.subtask_template_id}>
                                  {isCurrentlyEditing ? (
                                    <>
                                      <div
                                        key={filteredSubtask.subtask_template_id}
                                        className="grid grid-cols-6 gap-6 justify-center items-center border-b py-2"
                                      >
                                        {/* Subtask name */}
                                        <div className="ml-5">Edit Mode</div>
                                        {/* Planned Dates */}
                                        <div className="text-center">
                                          <Label>Planned Date Start</Label>
                                          <Input
                                            type="date"
                                            value={jobSubtask?.pDates?.start || ""}
                                            max={jobSubtask?.pDates?.end || undefined}
                                            onChange={(e) =>
                                              handleJobSubtaskChange(jobSubtask.job_subtask_id, "pDates", {
                                                ...jobSubtask.pDates,
                                                start: e.target.value,
                                              })
                                            }
                                          ></Input>
                                          <Label htmlFor="pDates">Planned Date End</Label>
                                          <Input
                                            type="date"
                                            value={jobSubtask?.pDates?.end || ""}
                                            min={jobSubtask?.pDates?.start || undefined}
                                            onChange={(e) =>
                                              handleJobSubtaskChange(jobSubtask.job_subtask_id, "pDates", {
                                                ...jobSubtask.pDates,
                                                end: e.target.value,
                                              })
                                            }
                                          ></Input>
                                        </div>
                                        {/* Realization Dates */}
                                        <div>
                                          <Label>Realization Date Start</Label>
                                          <Input
                                            type="date"
                                            value={jobSubtask?.rDates?.start || ""}
                                            max={jobSubtask?.rDates?.end || undefined}
                                            onChange={(e) =>
                                              handleJobSubtaskChange(jobSubtask.job_subtask_id, "rDates", {
                                                ...jobSubtask.rDates,
                                                start: e.target.value,
                                              })
                                            }
                                          ></Input>
                                          <Label>Realization Date End</Label>
                                          <Input
                                            type="date"
                                            value={jobSubtask?.rDates?.end || ""}
                                            min={jobSubtask?.rDates?.start || undefined}
                                            onChange={(e) =>
                                              handleJobSubtaskChange(jobSubtask.job_subtask_id, "rDates", {
                                                ...jobSubtask.rDates,
                                                end: e.target.value,
                                              })
                                            }
                                          ></Input>
                                        </div>

                                        <div className="flex justify-center text-center">
                                          <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                              <Button variant="outline" className="flex items-center">
                                                <span>{jobSubtask.status || "Choose status"}</span>
                                                <ChevronUp />
                                              </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent>
                                              <DropdownMenuLabel>Status</DropdownMenuLabel>
                                              <DropdownMenuSeparator />
                                              {["Not Started", "In Progress", "Completed", "On Hold"].map((status) => (
                                                <DropdownMenuItem
                                                  key={status}
                                                  onClick={() => {
                                                    // 1. Validation Guard Clause
                                                    if (
                                                      status === "Completed" &&
                                                      (!jobSubtask.rDates?.start ||
                                                        !jobSubtask.rDates?.end ||
                                                        !jobSubtask.pDates?.start ||
                                                        !jobSubtask.pDates?.end)
                                                    ) {
                                                      toast.warning(
                                                        "Please ensure all planned and realization dates are set before marking as Completed."
                                                      );
                                                      return;
                                                    }

                                                    // 2. Update status first
                                                    handleJobSubtaskChange(jobSubtask.job_subtask_id, "status", status);

                                                    // 3. Handle the progress update based on the status change
                                                    if (status === "Completed") {
                                                      handleJobSubtaskChange(jobSubtask.job_subtask_id, "progress", 1);
                                                    } else if (
                                                      jobSubtask.status === "Completed" &&
                                                      status !== "Completed"
                                                    ) {
                                                      // If the OLD status was "Completed" and the new one is not, reset progress.
                                                      handleJobSubtaskChange(jobSubtask.job_subtask_id, "progress", 0);
                                                    }
                                                  }}
                                                  className={
                                                    jobSubtask?.status === status ? "bg-gray-600 font-bold" : ""
                                                  }
                                                >
                                                  {status}
                                                </DropdownMenuItem>
                                              ))}
                                            </DropdownMenuContent>
                                          </DropdownMenu>
                                        </div>
                                        {/* Progress */}
                                        <div className="flex flex-row justify-center">
                                          <div>
                                            <Input
                                              min={0}
                                              max={100}
                                              type="number"
                                              value={jobSubtask?.progress * 100 || ""}
                                              className="w-20"
                                              onChange={(e) => {
                                                let value = Number(e.target.value);
                                                if (value < 0) value = 0;
                                                if (value > 100) value = 100;
                                                if (value == 100 && jobSubtask?.status !== "Completed") {
                                                  handleJobSubtaskChange(
                                                    jobSubtask.job_subtask_id,
                                                    "status",
                                                    "Completed"
                                                  );
                                                }
                                                handleJobSubtaskChange(
                                                  jobSubtask.job_subtask_id,
                                                  "progress",
                                                  value / 100
                                                );
                                              }}
                                              placeholder="0"
                                            ></Input>
                                          </div>
                                          <div className="text-center mt-1 ml-1">
                                            <Label>%</Label>
                                          </div>
                                        </div>
                                        {/* Action */}
                                        <div className="flex flex-row justify-center">
                                          <Button
                                            variant="default"
                                            className="w-10 bg-green-500"
                                            onClick={handleJobSubtaskSave}
                                          >
                                            <Check />
                                          </Button>
                                          <Button variant="destructive" className="ml-2 w-10" onClick={handleCancel}>
                                            <X />
                                          </Button>
                                        </div>
                                      </div>
                                    </>
                                  ) : (
                                    <>
                                      <div
                                        key={filteredSubtask.subtask_template_id}
                                        className="grid grid-cols-6 gap-6 items-center border-b py-2"
                                      >
                                        {/* Subtask name */}
                                        <div className="ml-5">{filteredSubtask.subtask_name}</div>
                                        {/* Planned Dates */}
                                        <div className="text-center">
                                          {jobSubtask?.pDates?.start
                                            ? new Date(jobSubtask.pDates.start).toLocaleDateString()
                                            : "—"}
                                          {" - "}
                                          {jobSubtask?.pDates?.end
                                            ? new Date(jobSubtask.pDates.end).toLocaleDateString()
                                            : "—"}
                                        </div>
                                        {/* Realization Dates */}
                                        <div className="text-center">
                                          {jobSubtask?.rDates?.start
                                            ? new Date(jobSubtask.rDates.start).toLocaleDateString()
                                            : "—"}
                                          {" - "}
                                          {jobSubtask?.rDates?.end
                                            ? new Date(jobSubtask.rDates.end).toLocaleDateString()
                                            : "—"}
                                        </div>
                                        <div className="text-center">
                                          {(() => {
                                            // Check for the specific status of an existing subtask
                                            if (jobSubtask?.status === "In Progress") {
                                              return <span className="text-blue-500">In Progress</span>;
                                            }
                                            if (jobSubtask?.status === "Completed") {
                                              return <span className="text-green-500">Completed</span>;
                                            }
                                            if (jobSubtask?.status === "On Hold") {
                                              return <span className="text-yellow-500">On Hold</span>;
                                            }
                                            // DEFAULT CASE: If the subtask doesn't exist OR its status is "Not Started", null, or empty
                                            return <span className="text-gray-500">Not Started</span>;
                                          })()}
                                        </div>
                                        {/* Progress */}
                                        <div className="flex flex-col justify-center items-center">
                                          {jobSubtask?.progress !== undefined ? (
                                            <Progress value={jobSubtask.progress * 100} className="w-full" />
                                          ) : (
                                            "—"
                                          )}
                                          {jobSubtask?.progress !== undefined && (
                                            <span className="mt-2">{jobSubtask.progress * 100}%</span>
                                          )}
                                        </div>
                                        {/* Action */}
                                        <div className="flex flex-row justify-center">
                                          <Button
                                            className="w-10"
                                            onClick={() => {
                                              if (jobSubtask) {
                                                // If subtask exists, edit it normally
                                                setEditingJobSubtaskId(jobSubtask.job_subtask_id);
                                                setOriginalEditingJobSubtaskId({ ...jobSubtask });
                                              } else {
                                                // If it doesn't exist, create it first
                                                handleCreateAndEditSubtask(filteredSubtask.subtask_template_id);
                                              }
                                            }}
                                          >
                                            <Pencil />
                                          </Button>
                                          {/* <Button variant="destructive" className="ml-2 w-10" onClick={handleDelete}>
                                            <Trash2 />
                                          </Button> */}
                                        </div>
                                      </div>
                                    </>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
              </TabsContent>
            ))}
          </Tabs>
        </div>
        <Card>
          <CardContent></CardContent>
        </Card>
      </div>
    </div>
  );
}
