import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Employees } from "@/lib/types";

interface EmployeeListItemProps {
  employee: Employees;
  vesselNameMap: Map<number, string>;
  onView: (users_id: number) => void;
}

export function EmployeeListItem({ employee, vesselNameMap, onView }: EmployeeListItemProps) {
  return (
    <div className="border-b last:border-b-0 lg:border-none">
      {/* ==================== 
          MOBILE CARD LAYOUT (Visible by default, hidden on large screens)
         ==================== */}
      <div className="p-4 lg:hidden">
        <div className="flex justify-between items-start gap-4">
          {/* Left side: Employee Info */}
          <div className="flex flex-col gap-1">
            <strong className="text-lg">
              {employee.first_name} {employee.last_name}
            </strong>
            <p className="text-sm font-medium text-primary">{employee.role}</p>
            <p className="text-sm text-muted-foreground">{employee.email}</p>
          </div>
          <Button size="sm" onClick={() => onView(employee.users_id)}>
            View
          </Button>
        </div>
        {employee?.ships_assigned && employee.ships_assigned.length > 0 && (
          <div className="mt-2">
            <p className="text-xs font-semibold text-muted-foreground mb-1">Ships Assigned:</p>
            <div className="flex flex-wrap gap-1">
              {employee.ships_assigned.map((imo) => (
                <Badge key={imo} variant="secondary">
                  {vesselNameMap.get(imo) || `IMO: ${imo}`}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ==================== 
          DESKTOP TABLE ROW (Hidden by default, visible on large screens)
         ==================== */}
      <div className="hidden lg:grid lg:grid-cols-[60px_160px_1fr_120px_1fr_100px] lg:gap-4 lg:py-5 lg:items-center">
        <span className="ml-6">{employee.users_id}</span>
        <span>
          <Button variant="link" onClick={() => onView(employee.users_id)} className="p-0 h-auto">
            {employee.first_name} {employee.last_name}
          </Button>
        </span>
        <span className="truncate">{employee.email}</span>
        <span>{employee.role}</span>
        <div>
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
        <span className="text-right mr-6">
          <Button size="sm" onClick={() => onView(employee.users_id)}>
            View
          </Button>
        </span>
      </div>
    </div>
  );
}
