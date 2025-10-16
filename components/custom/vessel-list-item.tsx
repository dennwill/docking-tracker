import { Button } from "@/components/ui/button";
import { Employees, Vessels } from "@/lib/types";
import { FLAG_STATES } from "@/lib/constants";

interface VesselListItemProps {
  vessel: Vessels;
  employees: Employees[] | null;
  onView: (MMSI: number) => void;
}

export function VesselListItem({ vessel, employees, onView }: VesselListItemProps) {
  // Helper to find the employee name
  const getOsName = () => {
    const matchingEmployee = employees?.find((emp) => emp.users_id === vessel.os_id);
    return matchingEmployee ? `${matchingEmployee.first_name} ${matchingEmployee.last_name}` : null;
  };

  const flagStateLabel = FLAG_STATES.find((fs) => fs.value === vessel.flag_state)?.label;

  return (
    <div className="border-b last:border-b-0 lg:border-none">
      {/* ==================== 
          MOBILE CARD LAYOUT (Visible by default, hidden on large screens)
         ==================== */}
      <div className="p-4 lg:hidden">
        <div className="flex justify-between items-start gap-4">
          {/* Left side: Vessel Info */}
          <div className="flex flex-col gap-1">
            <strong className="text-lg">{vessel.vessel_name || "N/A"}</strong>
            <p className="text-sm text-muted-foreground">
              IMO: <span className="font-mono">{vessel.IMO || "N/A"}</span>
            </p>
            <p className="text-sm text-muted-foreground">
              MMSI: <span className="font-mono">{vessel.MMSI || "N/A"}</span>
            </p>
            <p className="text-sm text-muted-foreground">
              Fleet: <span className="font-semibold">{vessel.fleet || "N/A"}</span>
            </p>
            <p className="text-sm text-muted-foreground">
              OS: <span className="font-semibold">{getOsName() || "N/A"}</span>
            </p>
          </div>
          <Button size="sm" onClick={() => onView(vessel.IMO)}>
            View
          </Button>
        </div>
      </div>

      {/* ==================== 
          DESKTOP TABLE ROW (Hidden by default, visible on large screens)
         ==================== */}
      <div className="hidden lg:grid lg:grid-cols-8 lg:gap-4 lg:py-5 lg:items-center">
        <span className="ml-6">{vessel.IMO || <span className="text-gray-500">N/A</span>}</span>
        <span>
          <Button variant="link" onClick={() => onView(vessel.IMO)} className="p-0 h-auto">
            {vessel.vessel_name || <span className="text-gray-500">N/A</span>}
          </Button>
        </span>
        <span>{vessel.call_sign || <span className="text-gray-500">N/A</span>}</span>
        <span>{vessel.MMSI || <span className="text-gray-500">N/A</span>}</span>
        <span>{flagStateLabel || <span className="text-gray-500">N/A</span>}</span>
        <span>{getOsName() || <span className="text-gray-500">N/A</span>}</span>
        <span>{vessel.fleet || <span className="text-gray-500">N/A</span>}</span>
        <span className="text-right mr-6">
          <Button size="sm" onClick={() => onView(vessel.IMO)}>
            View
          </Button>
        </span>
      </div>
    </div>
  );
}
