import { getSeedRows, getTemplateColumns, moduleDefinitions } from "@/lib/sheet-templates";
import { type OperationsModule, type WorkspaceSnapshot, type Highlight, type Metric } from "@/lib/types";


const baseSheets = [
  {
    id: "sheet-sales-main",
    name: "Dealer Sales Pipeline",
    module: "sales" as OperationsModule,
    ownerName: "Maria Lopez",
    lastActivityLabel: "6 minutes ago",
  },
  {
    id: "sheet-cs-main",
    name: "Customer Care Board",
    module: "customer-service" as OperationsModule,
    ownerName: "Lena Brooks",
    lastActivityLabel: "18 minutes ago",
  },
  {
    id: "sheet-ra-main",
    name: "Return Authorization Tracker",
    module: "ra" as OperationsModule,
    ownerName: "April Soto",
    lastActivityLabel: "32 minutes ago",
  },
  {
    id: "sheet-rfc-main",
    name: "Vendor Credit Recovery",
    module: "rfc" as OperationsModule,
    ownerName: "Nina Carter",
    lastActivityLabel: "1 hour ago",
  },
  {
    id: "sheet-da-main",
    name: "Damage Allowance Claims",
    module: "da" as OperationsModule,
    ownerName: "Chris Young",
    lastActivityLabel: "2 hours ago",
  },
];

export function getMockWorkspaceSnapshot(
  selectedModule: OperationsModule = "sales",
  selectedSheetId?: string,
): WorkspaceSnapshot {
  const moduleSheets = baseSheets.filter((sheet) => sheet.module === selectedModule);
  const activeSheetSummary =
    moduleSheets.find((sheet) => sheet.id === selectedSheetId) ?? moduleSheets[0];
  const activeRows = getSeedRows(selectedModule);

  return {
    source: "mock",
    authEnabled: false,
    workspaceId: "workspace-ms-appliances",
    name: "MS Appliances",
    description:
      "Internal operating system for appliance sales, customer support, return approvals, vendor credits, and damage allowances.",
    user: null,
    adminUsers: [],
    departments: [],
    notifications: [],
    modules: moduleDefinitions,
    activeModule: selectedModule,
    metrics: buildMetrics(selectedModule, activeRows),
    highlights: buildHighlights(selectedModule) as Highlight[],
    sheets: moduleSheets.map((sheet) => ({
      ...sheet,
      rowCount: getSeedRows(sheet.module).length,
    })),
    activeSheet: {
      id: activeSheetSummary.id,
      name: activeSheetSummary.name,
      module: activeSheetSummary.module,
      ownerName: activeSheetSummary.ownerName,
      lastActivityLabel: activeSheetSummary.lastActivityLabel,
      columns: getTemplateColumns(selectedModule),
      rows: activeRows,
      forms: [
        {
          id: "mock-form-1",
          sheet_id: activeSheetSummary.id,
          name: `${activeSheetSummary.name} Intake`,
          description: "Public intake form for new requests.",
          is_public: true,
          fields: []
        }
      ],
    },
  };
}

function buildMetrics(moduleId: OperationsModule, rows: WorkspaceSnapshot["activeSheet"]["rows"]): Metric[] {
  switch (moduleId) {
    case "sales":
      return [
        { label: "Open pipeline", value: "$412k", helper: "Weighted across active quotes" },
        { label: "Hot deals", value: "5", helper: "Close probability above 70%" },
        { label: "Rep coverage", value: "4", helper: "Active account owners" },
        { label: "Risk flags", value: "1", helper: "Margin approval pending" },
      ];
    case "customer-service":
      return [
        { label: "Open tickets", value: `${rows.length}`, helper: "Current active customer cases" },
        { label: "Within SLA", value: "88%", helper: "Based on due window tracking" },
        { label: "Escalations", value: "1", helper: "Immediate manufacturer follow-up needed" },
        { label: "Assigned agents", value: "3", helper: "Coverage across install and warranty" },
      ];
    case "ra":
      return [
        { label: "Pending RA", value: `${rows.length}`, helper: "Awaiting vendor or warehouse action" },
        { label: "Avg cycle", value: "4.2d", helper: "Authorization turnaround" },
        { label: "Photo gaps", value: "1", helper: "Cases missing required evidence" },
        { label: "Urgent units", value: "1", helper: "Hold inventory release risk" },
      ];
    case "rfc":
      return [
        { label: "Open credits", value: "$18.4k", helper: "Recovery value in process" },
        { label: "Vendor response", value: "72%", helper: "Within target turnaround" },
        { label: "Docs complete", value: "91%", helper: "Claims with all support attached" },
        { label: "Aging claims", value: "2", helper: "Past expected vendor response" },
      ];
    case "da":
      return [
        { label: "Open claims", value: `${rows.length}`, helper: "Damage allowances in review" },
        { label: "Recovery value", value: "$6.8k", helper: "Projected settlements" },
        { label: "Inspections due", value: "1", helper: "Needs unit verification" },
        { label: "High severity", value: "1", helper: "Requires manager visibility" },
      ];
    default:
      return [];
  }
}

function buildHighlights(moduleId: OperationsModule): Highlight[] {
  switch (moduleId) {
    case "sales":
      return [
        { label: "Top account", value: "Sunset Builders", helper: "Largest open package quote" },
        { label: "Next close", value: "Apr 30", helper: "Builder PO timing" },
        { label: "Critical step", value: "Margin approval", helper: "Holding one strategic deal" },
      ];
    case "customer-service":
      return [
        { label: "Hot issue", value: "Range door alignment", helper: "Past SLA and escalated" },
        { label: "Next follow-up", value: "10:30 AM", helper: "Install confirmation call" },
        { label: "Coverage gap", value: "Manufacturer parts", helper: "Blocking ticket closure" },
      ];
    case "ra":
      return [
        { label: "Urgent case", value: "RA-2041", helper: "Need vendor photo set" },
        { label: "Next milestone", value: "Vendor approval", helper: "Awaiting return instruction" },
        { label: "Warehouse risk", value: "Space hold", helper: "Pending disposition" },
      ];
    case "rfc":
      return [
        { label: "Largest credit", value: "Samsung dishwasher", helper: "Freight damage reimbursement" },
        { label: "Next milestone", value: "Apr 22", helper: "Vendor decision target" },
        { label: "Critical doc", value: "POD + photos", helper: "Must stay attached for audit" },
      ];
    case "da":
      return [
        { label: "Open severity", value: "Cosmetic scratch", helper: "Allowance likely if verified" },
        { label: "Next milestone", value: "Apr 17", helper: "Inspection confirmation required" },
        { label: "Critical need", value: "Model tag photo", helper: "Claim cannot submit without it" },
      ];
    default:
      return [];
  }
}
