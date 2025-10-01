"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { JobSubtasks } from "@/lib/types";
import { format } from "date-fns";
import { Plus } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Caveat } from "next/font/google";

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["400", "700"],
});

type DockingJobs = {
  job_id: number;
  IMO: number;
  vessels: {
    vessel_name: string;
  };
  type: string;
  reason: string;
  shipyard: string;
  est_start_date: string | Date;
  est_completion_date: string | Date;
  os_id: number;
  overall_completion: number;
};

type ProcessedDockingJob = DockingJobs & {
  totalSubtasks: number;
  completedSubtasks: number;
  completionPercentage: number;
};

// --- COMPONENT ---

export default function DockingPage() {
  const [docking, setDocking] = useState<DockingJobs[]>([]);
  const [jobSubtasks, setJobSubtasks] = useState<JobSubtasks[]>([]);
  const [subtasksTemplate, setSubtasksTemplate] = useState<JobSubtasks[]>([]);
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDockingData = async () => {
      try {
        const [dockingRes, jobSubtaskRes, subtasksTemplateRes] = await Promise.all([
          fetch("/api/docking"),
          fetch("/api/docking/all_job_subtasks"),
          fetch("/api/docking/subtasks_template"), // If needed elsewhere
        ]);

        if (!dockingRes.ok || !jobSubtaskRes.ok || !subtasksTemplateRes.ok) {
          throw new Error("Failed to fetch docking data");
        }

        const dockingData: DockingJobs[] = await dockingRes.json();
        const jobSubtaskData: JobSubtasks[] = await jobSubtaskRes.json();
        const subtasksTemplateData: JobSubtasks[] = await subtasksTemplateRes.json();
        setDocking(dockingData);
        setJobSubtasks(jobSubtaskData);
        setSubtasksTemplate(subtasksTemplateData);
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDockingData();
  }, []);

  // --- EFFICIENT DATA PROCESSING ---

  console.log("Docking Jobs:", docking);
  console.log("Job Subtasks:", jobSubtasks);
  const dockingJobsWithStats: ProcessedDockingJob[] = useMemo(() => {
    if (!docking.length) {
      return [];
    }

    // More efficient: Group subtasks by job_id once to avoid repeated filtering
    const subtasksByJobId = jobSubtasks.reduce((acc, subtask) => {
      (acc[subtask.job_id] = acc[subtask.job_id] || []).push(subtask);
      return acc;
    }, {} as Record<number, JobSubtasks[]>);

    return docking.map((job) => {
      const relevantSubtasks = subtasksByJobId[job.job_id] || [];
      const completedCount = relevantSubtasks.filter((subtask) => subtask.status === "Completed").length;
      const totalCount = subtasksTemplate.length;
      const percentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

      return {
        ...job,
        totalSubtasks: subtasksTemplate.length,
        completedSubtasks: completedCount,
        completionPercentage: percentage,
      };
    });
  }, [docking, jobSubtasks, subtasksTemplate]);

  console.log("Docking Jobs with Stats:", dockingJobsWithStats);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-400 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading docking jobs...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="px-8 md:px-16 lg:px-24 xl:px-28 py-8 w-full">
      {/* --- PAGE HEADER --- */}
      <div className="text-center p-10">
        <h1 className="text-3xl font-bold tracking-tight">Docking Jobs</h1>
        <p className="text-muted-foreground mt-2">Overview of all vessels currently undergoing maintenance.</p>
      </div>

      {dockingJobsWithStats.length === 0 ? (
        <>
          <div className="text-center text-gray-500 py-20 text-lg">No docking jobs found.</div>
          <Image
            src="/images/swirl-arrow.png"
            width={150}
            height={150}
            alt="Swirl Arrow"
            className="fixed bottom-24 right-8"
          />
          <span className={`fixed bottom-25 mt-14 mr-8 right-8 text-xl ${caveat.className}`}>
            Initiate your <br />
            first docking job
          </span>
        </>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8 m-8">
          {dockingJobsWithStats.map((docked) => (
            <Link href={`/admin/docking/${docked.job_id}`} key={docked.job_id}>
              <Card className="hover:shadow-lg hover:border-primary transition-all duration-200 h-full flex flex-col">
                <CardHeader>
                  <CardTitle>{docked.vessels.vessel_name}</CardTitle>
                  <CardDescription>IMO: {docked.IMO}</CardDescription>
                </CardHeader>
                <CardContent className="flex-grow">
                  {/* Main Progress Indicator */}
                  <div className="mb-4">
                    <span className="text-3xl font-bold">
                      {Math.round((docked.completedSubtasks / docked.totalSubtasks) * 100)}%
                    </span>
                    <span className="text-sm text-muted-foreground"> Complete</span>
                  </div>
                  <Progress
                    value={Math.round((docked.completedSubtasks / docked.totalSubtasks) * 100)}
                    className="w-full"
                  />
                  <div className="text-sm text-muted-foreground mt-2">
                    {docked.completedSubtasks} / {docked.totalSubtasks} subtasks done
                  </div>
                </CardContent>
                <CardFooter>
                  <div className="text-xs text-muted-foreground">
                    Est. Completion: {format(new Date(docked.est_completion_date), "dd MMM yyyy")}
                  </div>
                </CardFooter>
              </Card>
            </Link>
          ))}
        </div>
      )}

      {/* --- FLOATING ACTION BUTTON --- */}
      <Button
        className="fixed bottom-8 right-8 z-50 shadow-lg rounded-full h-14 px-5"
        onClick={() => router.push("/admin/docking/add")}
      >
        <Plus className="mr-2 h-5 w-5" />
        Initiate Docking
      </Button>
    </div>
  );
}
