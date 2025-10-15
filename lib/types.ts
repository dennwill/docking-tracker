export type Vessels = {
  IMO: number;
  MMSI: number;
  vessel_name: string;
  call_sign: string;
  flag_state: string;
  os_id: number;
  fleet: number;
};

export type Employees = {
  users_id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone_number: string;
  date_of_birth: string;
  sex: string;
  ships_assigned: number[];
  role: string;
  joined_at: string
};

export type JobSubtasks = {
  job_subtask_id: number;
  pDates: {
    start: string;
    end: string;
  };
  rDates: {
    start: string;
    end: string;
  };
  progress: number;
  notes: string;
  status: string;
  subtask_template_id: number;
  job_id: number;
};

export type Status = {
  status_id: number;
  updated_at: string;
  status: string;
  reason: string;
  IMO: number;
  vessels: {
    vessel_name: string;
    fleet: number
  };
  target_date: string;
  fleet?: number
};

export type DockingJobs = {
  job_id: number;
  vessels: {
    IMO: number;
    vessel_name: string;
  };
  type: string;
  reason: string;
  shipyard: string;
  est_start_date: Date | string;
  est_completion_date: Date | string;
  os_id: number;
  overall_completion: number;
};

export type TaskCategories = {
  category_id: number;
  category_name: string;
};

export type TasksTemplate = {
  task_template_id: number;
  category_id: number;
  task_name: string;
};

export type SubtaskTemplate = {
  subtask_template_id: number;
  subtask_name: string;
  task_template_id: number;
};

export type EmployeeFormState = {
  first_name: string;
  last_name: string;
  email: string;
  phone_number: string;
  date_of_birth: string;
  sex: string;
  ships_assigned: number[];
  role: string;
};

export type VesselFormState = {
  IMO: string; // Keep as string for input, convert on submit
  vessel_name: string;
  call_sign: string;
  flag_state: string;
  os_id: string; // Person in Charge (Owner Superintendent ID)
  fleet: string;
  MMSI: string; // Keep as string for input, convert on submit
};

export type Superintendent = {
  users_id: number;
  first_name: string;
  last_name: string;
  role: string;
};

export type DockingFormState = {
  IMO: string;
  vessel_name: string;
  type: string;
  reason: string;
  shipyard: string;
  est_start_date: string;
  est_completion_date: string;
  os_id: string; // Owner Superintendent ID
};